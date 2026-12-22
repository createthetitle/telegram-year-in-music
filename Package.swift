// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "YearInMusic",
    platforms: [.iOS(.v16)],
    products: [.library(name: "YearInMusic", targets: ["YearInMusic"])],
    targets: [.target(name: "YearInMusic", path: "iOS", resources: [.copy("index.html"), .copy("note.html")])]
)
