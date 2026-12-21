//
//  AboutStoreView.swift
//  idk plus
//
//  About screen for the store build. KSign / Afaq credits were removed; the
//  screen attributes the store to its developer and channel only.
//

import SwiftUI
import NimbleViews
import NimbleExtensions
import AltSourceKit

struct AboutStoreView: View {
	var body: some View {
		NBList(.localized("About")) {
			Section {
				VStack(spacing: 10) {
					AsyncImage(url: StoreConfig.logoURL) { phase in
						switch phase {
						case .success(let image):
							image.resizable().scaledToFit()
						default:
							ZStack {
								LinearGradient(
									colors: [Color(hex: "#4f8dfd"), Color(hex: "#7b5cff")],
									startPoint: .topLeading,
									endPoint: .bottomTrailing
								)
								Text("idk")
									.font(.system(size: 30, weight: .heavy, design: .rounded))
									.foregroundStyle(.white)
							}
						}
					}
					.frame(width: 84, height: 84)
					.clipShape(RoundedRectangle(cornerRadius: 23, style: .continuous))

					Text(StoreConfig.storeName)
						.font(.title2)
						.bold()

					HStack(spacing: 4) {
						Text("Version")
						Text(Bundle.main.version)
					}
					.font(.footnote)
					.foregroundStyle(.secondary)
				}
				.frame(maxWidth: .infinity)
				.listRowBackground(EmptyView())
			}

			NBSection(.localized("Credits")) {
				_credit(name: "dev idk", desc: StoreConfig.developer, url: StoreConfig.developerURL)
			}

			NBSection(.localized("Channel")) {
				_credit(name: StoreConfig.channel, desc: .localized("قناة المتجر"), url: StoreConfig.channelURL)
			} footer: {
				Text(Bundle.main.bundleIdentifier ?? "")
			}

			NBSection(.localized("License")) {
				Text(.localized("idk plus مبني على مشروع مرخّص بـ GPL-3.0. انظر ملف LICENSE في المستودع."))
					.font(.footnote)
					.foregroundStyle(.secondary)
			}
		}
	}

	@ViewBuilder
	private func _credit(name: String, desc: String, url: URL) -> some View {
		FRIconCellView(
			title: name,
			subtitle: desc,
			iconUrl: nil,
			trailing: AnyView(
				Image(systemName: "arrow.up.right")
					.foregroundStyle(.secondary)
			)
		)
		.onTapGesture {
			UIApplication.open(url)
		}
	}
}
