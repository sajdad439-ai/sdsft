//
//  StoreConfig.swift
//  idk plus
//
//  Single source of truth for the store integration: brand, endpoints, and
//  the worker host. The API base is injected at build time through the
//  IDK_API_BASE Info.plist key (see .github/workflows/build-ipa.yml); the
//  fallback keeps local Xcode previews working.
//

import Foundation

enum StoreConfig {

    // MARK: - Branding

    static let storeName = "idk plus"
    static let storeNameArabic = "آي دي كي بلس"
    static let urlScheme = "idkplus"

    static let logoURL = URL(string: "https://i.postimg.cc/ZK45qXtF/5EFE5939-F8E2-4690-9D55-42D56960DA8B.png")!
    static let bannerURL = URL(string: "https://i.postimg.cc/jqGkQrdD/C9C8D46A-3CDD-4E4D-8169-21A60D49875C.jpg")!

    static let developer = "dev idk (@x_arw)"
    static let channel = "@xar_ipa"
    static let developerURL = URL(string: "https://t.me/x_arw")!
    static let channelURL = URL(string: "https://t.me/xar_ipa")!

    // MARK: - Edge API (Cloudflare Worker + KV)

    static var apiBase: URL {
        if let raw = Bundle.main.object(forInfoDictionaryKey: "IDK_API_BASE") as? String,
           let url = URL(string: raw), url.host != nil {
            return url
        }
        return URL(string: "https://idk-plus.workers.dev")!
    }

    static var storePageURL: URL {
        apiBase
    }

    // MARK: - Storage keys

    enum Keys {
        static let udid = "plus.udid"
        static let lastCheck = "plus.lastCheck"
        static let certImported = "plus.certImported"
    }

    // MARK: - Device identity

    /// The hardware UDID. Read from MobileGestalt when Apple's private API is
    /// available, otherwise fall back to a value the user entered (or that the
    /// web portal wrote through the app).
    static var deviceUdid: String? {
        if let stored = UserDefaults.standard.string(forKey: Keys.udid), !stored.isEmpty {
            return stored
        }
        return DeviceIdentity.udid()
    }

    static func rememberUdid(_ value: String) {
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        UserDefaults.standard.set(trimmed, forKey: Keys.udid)
    }
}
