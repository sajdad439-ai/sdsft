//
//  StoreAPI.swift
//  idk plus
//
//  Thin client for the Cloudflare Worker. Mirrors the routes implemented in
//  `worker/src/index.js`; keep the two in step.
//
//    GET /api/check?udid=...        -> { ok, udid, active, known, name, model }
//    GET /api/certificate?udid=...  -> { ok, name, p12Base64, provisionBase64,
//                                        password, expiresAt }
//

import Foundation

enum StoreAPI {

    enum StoreError: LocalizedError {
        case badPayload
        case notActivated
        case transport

        var errorDescription: String? {
            switch self {
            case .badPayload:   return "تعذّر قراءة بيانات المتجر."
            case .notActivated: return "هذا الجهاز غير مفعّل بعد."
            case .transport:    return "تعذّر الاتصال بالخادم."
            }
        }
    }

    struct CheckResult: Decodable {
        let ok: Bool
        let udid: String?
        let active: Bool
        let known: Bool?
        let name: String?
        let model: String?
        let product: String?
        let version: String?
        let expiresAt: Date?
    }

    struct CertificateBundle: Decodable {
        let ok: Bool
        let name: String?
        let p12Base64: String
        let provisionBase64: String?
        let password: String?
        let expiresAt: Date?
    }

    private static func url(_ path: String, query: [URLQueryItem] = []) -> URL {
        var components = URLComponents(url: StoreConfig.apiBase.appendingPathComponent(path), resolvingAgainstBaseURL: false)
        components?.queryItems = query.isEmpty ? nil : query
        return components?.url ?? StoreConfig.apiBase.appendingPathComponent(path)
    }

    private static func decoder() -> JSONDecoder {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        return decoder
    }

    /// Subscription status for a UDID. Never cached — the store is the source
    /// of truth, and the app calls this on every appearance.
    static func check(udid: String) async throws -> CheckResult {
        let request = URLRequest(url: url("api/check", query: [URLQueryItem(name: "udid", value: udid)]))
        do {
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                throw StoreError.transport
            }
            return try decoder().decode(CheckResult.self, from: data)
        } catch let error as StoreError {
            throw error
        } catch {
            throw StoreError.transport
        }
    }

    /// The automatic certificate that ships with the store. Returns nil when the
    /// operator has not published one yet.
    static func certificate(udid: String) async throws -> CertificateBundle? {
        let request = URLRequest(url: url("api/certificate", query: [URLQueryItem(name: "udid", value: udid)]))
        do {
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse else { throw StoreError.transport }
            if http.statusCode == 404 { return nil }
            guard (200...299).contains(http.statusCode) else { throw StoreError.notActivated }
            return try decoder().decode(CertificateBundle.self, from: data)
        } catch let error as StoreError {
            throw error
        } catch {
            throw StoreError.transport
        }
    }

    /// Fetch the store certificate and import it into the signing store. Returns
    /// a user-facing message; `true` means a new certificate is now available.
    @discardableResult
    static func importStoreCertificate(udid: String) async -> Result<String, Error> {
        do {
            guard let bundle = try await certificate(udid: udid) else {
                return .success("لا توجد شهادة منشورة من المتجر حاليًا.")
            }
            guard let p12 = Data(base64Encoded: bundle.p12Base64),
                  let provision = bundle.provisionBase64.flatMap({ Data(base64Encoded: $0) }) else {
                return .failure(StoreError.badPayload)
            }

            let directory = FileManager.default.temporaryDirectory
            let p12URL = directory.appendingPathComponent("idkplus-cert.p12")
            let provisionURL = directory.appendingPathComponent("idkplus-cert.mobileprovision")
            try p12.write(to: p12URL)
            try provision.write(to: provisionURL)

            return await withCheckedContinuation { continuation in
                FR.handleCertificateFiles(
                    p12URL: p12URL,
                    provisionURL: provisionURL,
                    p12Password: bundle.password ?? "",
                    certificateName: bundle.name ?? StoreConfig.storeName
                ) { error in
                    try? FileManager.default.removeItem(at: p12URL)
                    try? FileManager.default.removeItem(at: provisionURL)
                    if let error {
                        continuation.resume(returning: .failure(error))
                    } else {
                        UserDefaults.standard.set(true, forKey: StoreConfig.Keys.certImported)
                        continuation.resume(returning: .success("تم استيراد شهادة المتجر تلقائيًا."))
                    }
                }
            }
        } catch {
            return .failure(error)
        }
    }
}
