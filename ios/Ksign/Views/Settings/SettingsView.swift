//
//  SettingsView.swift
//  Feather
//
//  Created by samara on 10.04.2025.
//
//  idk plus: the Certificates section, the donation row, the file-manager
//  shortcuts and the upstream KSign links were removed. The screen now exposes
//  the store's own verification and certificate surfaces.
//

import SwiftUI
import NimbleViews

// MARK: - View
struct SettingsView: View {
	// MARK: Body
    var body: some View {
		NBNavigationView(.localized("Settings")) {
			Form {
				Section {
					NavigationLink(destination: AboutStoreView()) {
						Label(.localized("About"), systemImage: "info.circle")
					}
					NavigationLink(destination: StoreVerificationView()) {
						Label(.localized("Subscription Verification"), systemImage: "checkmark.seal")
					}
				}

				Section {
                    NavigationLink(destination: AppIconView()) {
                        Label(.localized("App Icon"), systemImage: "app.badge")
                    }
					NavigationLink(destination: AppearanceView()) {
                        Label(.localized("Appearance"), systemImage: "paintbrush")
                    }
				}

				NBSection(.localized("Features")) {
                    NavigationLink(destination: LogsView(manager: LogsManager.shared)) {
                        Label(.localized("Logs"), systemImage: "apple.terminal")
                    }
					NavigationLink(destination: AppFeaturesView()) {
                        Label(.localized("App Features"), systemImage: "sparkles")
                    }
					NavigationLink(destination: ConfigurationView()) {
                        Label(.localized("Signing Options"), systemImage: "gear")
                    }
					NavigationLink(destination: ArchiveView()) {
                        Label(.localized("Archive & Extraction"), systemImage: "archivebox")
                    }
					NavigationLink(destination: InstallationView()) {
                        Label(.localized("Installation"), systemImage: "server.rack")
                    }
				}

                Section {
                    NavigationLink(destination: ResetView()) {
                        Label(.localized("Reset"), systemImage: "trash")
                    }
                } footer: {
                    Text(.localized("Reset the applications sources, certificates, apps, and general contents."))
                }

				NBSection(.localized("idk plus")) {
					Button(.localized("Channel"), systemImage: "paperplane.circle") {
						UIApplication.open(StoreConfig.channelURL)
					}
					Button(.localized("Developer"), systemImage: "person.circle") {
						UIApplication.open(StoreConfig.developerURL)
					}
				} footer: {
					Text(.localized("idk plus — dev idk (@x_arw) — @xar_ipa"))
				}
            }
        }
    }
}
