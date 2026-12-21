//
//  StoreVerificationView.swift
//  idk plus
//
//  In-app verification section. It asks the Cloudflare Worker
//  (`/api/check?udid=…`) whether this device's subscription is active, and can
//  pull the automatic store certificate. This is the same source of truth the
//  web portal uses.
//

import SwiftUI
import NimbleViews
import NimbleExtensions
import AltSourceKit

struct StoreVerificationView: View {

    enum State: Equatable {
        case unknown
        case checking
        case active
        case inactive
        case failed(String)
    }

    @State private var state: State = .unknown
    @State private var udid: String = StoreConfig.deviceUdid ?? ""
    @State private var deviceDetail: String = ""
    @State private var manualUdid: String = ""
    @State private var certificateMessage: String = ""
    @State private var isImportingCertificate = false

    var body: some View {
        NBList(.localized("التحقق من الاشتراك")) {
            Section {
               	VStack(spacing: 12) {
                    statusBadge
                    if !deviceDetail.isEmpty {
                        Text(deviceDetail)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                    }
                    if !udid.isEmpty {
                        Text(udid)
                            .font(.system(.footnote, design: .monospaced))
                            .foregroundStyle(.secondary)
                            .textSelection(.enabled)
                            .directionAware()
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 6)
                .listRowBackground(EmptyView())
            }

            NBSection(.localized("الإجراءات")) {
                Button(.localized("فحص الآن"), systemImage: "arrow.trianglehead.2.clockwise") {
                    Task { await verify() }
                }
                .disabled(udid.isEmpty || state == .checking)

                Button(.localized("سحب UDID من المتصفح"), systemImage: "link") {
                    UIApplication.open(StoreConfig.storePageURL)
                }

                Button(.localized("استيراد شهادة المتجر"), systemImage: "signature") {
                    Task { await importCertificate() }
                }
                .disabled(udid.isEmpty || isImportingCertificate)
            } footer: {
                Text(.localized("الشهادة التلقائية تأتي مع المتجر وتُستورد عند توفرها."))
            }

            if StoreConfig.deviceUdid == nil {
                NBSection(.localized("إدخال UDID يدويًا")) {
                    TextField("00008110-001A2B3C4D5E", text: $manualUdid)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    Button(.localized("حفظ"), systemImage: "square.and.arrow.down") {
                        let value = manualUdid.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !value.isEmpty else { return }
                        StoreConfig.rememberUdid(value)
                        udid = value
                        Task { await verify() }
                    }
                    .disabled(manualUdid.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                } footer: {
                    Text(.localized("إذا لم يتعرف التطبيق على معرّف جهازك تلقائيًا، الصق المعرّف الذي ظهر في صفحة المتجر."))
                }
            }

            if !certificateMessage.isEmpty {
                Section {
                    Text(certificateMessage)
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
            }
        }
        .task {
            if let value = StoreConfig.deviceUdid, !value.isEmpty, udid.isEmpty {
                udid = value
            }
            await verify()
        }
    }

    @ViewBuilder
    private var statusBadge: some View {
        switch state {
        case .unknown:
            statusLabel(.localized("بانتظار الفحص"), color: Color(hex: "#f5a524"), icon: "hourglass")
        case .checking:
            HStack(spacing: 8) {
                ProgressView()
                Text(.localized("جارٍ الفحص…"))
            }
            .font(.headline)
        case .active:
            statusLabel(.localized("اشتراك فعّال"), color: Color(hex: "#31c48d"), icon: "checkmark.seal.fill")
        case .inactive:
            statusLabel(.localized("غير مشترك"), color: Color(hex: "#f05a6a"), icon: "xmark.seal.fill")
        case .failed(let message):
            statusLabel(message, color: Color(hex: "#f05a6a"), icon: "exclamationmark.triangle.fill")
        }
    }

    private func statusLabel(_ text: String, color: Color, icon: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: icon)
            Text(text).fontWeight(.700)
        }
        .font(.headline)
        .foregroundStyle(color)
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(color.opacity(0.12))
        .clipShape(Capsule())
    }

    // MARK: - Actions

    private func verify() async {
        let target = udid.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !target.isEmpty else { state = .failed(.localized("لا يوجد معرّف جهاز")); return }
        state = .checking
        do {
            let result = try await StoreAPI.check(udid: target)
            if result.active {
                state = .active
            } else {
                state = .inactive
            }
            var parts: [String] = []
            if let name = result.name, !name.isEmpty { parts.append(name) }
            if let model = result.model, !model.isEmpty { parts.append(model) }
            deviceDetail = parts.joined(separator: " • ")
            UserDefaults.standard.set(Date().timeIntervalSince1970, forKey: StoreConfig.Keys.lastCheck)
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    private func importCertificate() async {
        let target = udid.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !target.isEmpty else { return }
        isImportingCertificate = true
        defer { isImportingCertificate = false }
        let result = await StoreAPI.importStoreCertificate(udid: target)
        switch result {
        case .success(let message): certificateMessage = message
        case .failure(let error): certificateMessage = error.localizedDescription
        }
    }
}

private extension View {
    /// Keep the monospaced UDID left-to-right inside the right-to-left form.
    func directionAware() -> some View {
        self.environment(\.layoutDirection, .leftToRight)
    }
}
