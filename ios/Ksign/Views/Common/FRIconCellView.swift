//
//  FRIconCellView.swift
//  NimbleKit
//
//  Created by samara on 3.05.2025.
//

import SwiftUI
import NukeUI
import NimbleViews

// MARK: - View
struct FRIconCellView: View {
	var title: String
	var subtitle: String
	var iconUrl: URL?
	var trailing: AnyView?
	var titleLineLimit: Int?
	
	init(
		title: String,
		subtitle: String,
		iconUrl: URL?,
		trailing: AnyView? = nil,
		titleLineLimit: Int? = nil
	) {
		self.title = title
		self.subtitle = subtitle
		self.iconUrl = iconUrl
		self.trailing = trailing
		self.titleLineLimit = titleLineLimit
	}
	
	// MARK: Body
	var body: some View {
		HStack(spacing: 9) {
			if let iconURL = iconUrl {
				LazyImage(url: iconURL) { state in
					if let image = state.image {
						image.appIconStyle()
					} else {
						standardIcon
					}
				}
			} else {
				standardIcon
			}
			
			NBTitleWithSubtitleView(
				title: title,
				subtitle: subtitle,
				linelimit: titleLineLimit
			)
			
			if let trailing = trailing {
				Spacer()
				trailing
			}
		}
	}
	
	var standardIcon: some View {
		Image("App_Unknown")
			.appIconStyle()
	}
}
