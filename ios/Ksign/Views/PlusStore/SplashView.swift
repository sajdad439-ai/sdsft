//
//  SplashView.swift
//  idk plus
//
//  Branded launch screen. It is a designed surface — gradient, monogram and
//  wordmark — not the raw store image dropped on a blank background. The logo
//  is loaded from the store when reachable and falls back to the monogram.
//

import SwiftUI
import AltSourceKit

struct SplashView: View {
	var body: some View {
		ZStack {
			LinearGradient(
				colors: [Color(hex: "#0a0f1e"), Color(hex: "#131a30")],
				startPoint: .topLeading,
				endPoint: .bottomTrailing
			)
			.ignoresSafeArea()

			VStack(spacing: 20) {
				AsyncImage(url: StoreConfig.logoURL) { phase in
					switch phase {
					case .success(let image):
						image.resizable().scaledToFit()
					default:
						monogram
					}
				}
				.frame(width: 96, height: 96)
				.clipShape(RoundedRectangle(cornerRadius: 27, style: .continuous))
				.shadow(color: Color(hex: "#4f8dfd").opacity(0.45), radius: 30, y: 14)

				VStack(spacing: 6) {
					Text(StoreConfig.storeName)
						.font(.system(size: 30, weight: .heavy, design: .rounded))
					Text(StoreConfig.developer)
						.font(.footnote)
						.foregroundStyle(.secondary)
				}

				ProgressView()
					.padding(.top, 10)
			}
			.padding(.bottom, 40)
		}
	}

	private var monogram: some View {
		ZStack {
			LinearGradient(
				colors: [Color(hex: "#4f8dfd"), Color(hex: "#7b5cff")],
				startPoint: .topLeading,
				endPoint: .bottomTrailing
			)
			Text("idk")
				.font(.system(size: 34, weight: .heavy, design: .rounded))
				.foregroundStyle(.white)
		}
		.frame(width: 96, height: 96)
	}
}
