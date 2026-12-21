//
//  DeviceIdentity.swift
//  idk plus
//
//  Reads the device's hardware UDID through Apple's private MobileGestalt
//  dictionary. Apple does not expose UDID publicly, but the ProfileService
//  enrolment on the web portal uses the same identifier, so the app checks the
//  exact value the store already knows.
//
//  If MobileGestalt is unavailable the caller falls back to a user-entered
//  UDID, so the verification screen still works.
//

import Foundation
import Darwin

enum DeviceIdentity {

    private static let libraryPath = "/usr/lib/libMobileGestalt.dylib"
    private static let symbolName = "MGCopyAnswer"

    static func mobileGestaltValue(for key: String) -> String? {
        guard let handle = dlopen(libraryPath, RTLD_LAZY) else { return nil }
        defer { dlclose(handle) }

        guard let pointer = dlsym(handle, symbolName) else { return nil }
        typealias MGCopyAnswerFunction = @convention(c) (CFString) -> CFTypeRef?
        let function = unsafeBitCast(pointer, to: MGCopyAnswerFunction.self)

        guard let value = function(key as CFString) else { return nil }
        return value as? String
    }

    /// Hardware UDID, e.g. `00008110-001A2B3C4D5E`.
    static func udid() -> String? {
        guard let value = mobileGestaltValue(for: "UniqueDeviceID") else { return nil }
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }
}
