import UIKit
import WebKit

/// A ranked snapshot from the host's listening service. Counts cover the whole year.
public struct MusicRecap: Codable {
    public let name: String
    public let minutes: Int
    public let songCount: Int
    public let artistCount: Int
    public let songs: [[String]]
    public let artists: [String]

    public init?(name: String, minutes: Int, songCount: Int, artistCount: Int,
                 songs: [(title: String, artist: String)], artists: [String]) {
        guard !name.isEmpty, minutes >= 0, songCount >= 5, artistCount >= 5,
              songs.count == 5, artists.count == 5 else { return nil }
        self.name = name
        self.minutes = minutes
        self.songCount = songCount
        self.artistCount = artistCount
        self.songs = songs.map { [$0.title, $0.artist] }
        self.artists = artists
    }
}

/// Add above the chat list. On tap, present MusicStoriesController.
@MainActor public final class MusicRecapBanner: UIControl {
    public init(onOpen: @escaping () -> Void) {
        super.init(frame: .zero)
        let emoji = WKWebView(frame: .zero)
        emoji.isOpaque = false
        emoji.backgroundColor = .clear
        emoji.scrollView.backgroundColor = .clear
        emoji.scrollView.contentInsetAdjustmentBehavior = .never
        emoji.scrollView.isScrollEnabled = false
        emoji.isUserInteractionEnabled = false
        emoji.widthAnchor.constraint(equalToConstant: 49).isActive = true
        emoji.heightAnchor.constraint(equalToConstant: 49).isActive = true
        if let url = Bundle.module.url(forResource: "note", withExtension: "html") {
            emoji.loadFileURL(url, allowingReadAccessTo: url)
        }
        emoji.setContentHuggingPriority(.required, for: .horizontal)
        let body = UILabel()
        body.numberOfLines = 0
        let text = "Your Year In Music is ready!\nOpen your Stories to check it out!"
        let value = NSMutableAttributedString(string: text, attributes: [.font: UIFont.systemFont(ofSize: 15.5)])
        value.addAttribute(.font, value: UIFont.boldSystemFont(ofSize: 15.5),
                           range: (text as NSString).range(of: "Year In Music"))
        body.attributedText = value
        let arrow = UIImageView(image: UIImage(systemName: "chevron.right"))
        arrow.tintColor = .tertiaryLabel
        arrow.setContentHuggingPriority(.required, for: .horizontal)
        let row = UIStackView(arrangedSubviews: [emoji, body, arrow])
        row.axis = .horizontal
        row.alignment = .center
        row.spacing = 6
        row.isUserInteractionEnabled = false
        row.translatesAutoresizingMaskIntoConstraints = false
        addSubview(row)
        NSLayoutConstraint.activate([
            row.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 12),
            row.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -16),
            row.topAnchor.constraint(equalTo: topAnchor, constant: 9),
            row.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -9)
        ])
        isAccessibilityElement = true
        accessibilityLabel = text
        accessibilityTraits = .button
        addAction(UIAction { _ in onOpen() }, for: .touchUpInside)
    }
    public override var intrinsicContentSize: CGSize { CGSize(width: UIView.noIntrinsicMetric, height: 67) }
    public override var isHighlighted: Bool {
        didSet { alpha = isHighlighted ? 0.55 : 1 }
    }
    @available(*, unavailable) required init?(coder: NSCoder) { fatalError() }
}

private final class RecapMessages: NSObject, WKScriptMessageHandler {
    weak var owner: MusicStoriesController?
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let payload = message.body as? [String: Any] else { return }
        owner?.receive(payload)
    }
}

/// WKWebView and UIActivityViewController host. Pass nil to run with sample data.
@MainActor public final class MusicStoriesController: UIViewController {
    private let recap: MusicRecap?
    private var web: WKWebView!
    private var light = false
    public override var preferredStatusBarStyle: UIStatusBarStyle { light ? .lightContent : .darkContent }
    public override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }
    public init(recap: MusicRecap? = nil) {
        self.recap = recap
        super.init(nibName: nil, bundle: nil)
        modalPresentationStyle = .fullScreen
    }
    @available(*, unavailable) required init?(coder: NSCoder) { fatalError() }

    public override func viewDidLoad() {
        super.viewDidLoad()
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        let receiver = RecapMessages()
        receiver.owner = self
        config.userContentController.add(receiver, name: "recap")
        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false
        web.isOpaque = false
        view.backgroundColor = .systemBackground
        view.addSubview(web)
        guard let url = Bundle.module.url(forResource: "index", withExtension: "html") else {
            showError()
            return
        }
        web.loadFileURL(url, allowingReadAccessTo: url)
    }

    private func showError() {
        let close = UIButton(type: .system)
        close.setTitle("Stories unavailable · Close", for: .normal)
        close.addAction(UIAction { [weak self] _ in self?.dismiss(animated: true) }, for: .touchUpInside)
        close.frame = view.bounds
        close.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(close)
    }

    fileprivate func receive(_ payload: [String: Any]) {
        switch payload["type"] as? String {
        case "ready":
            var arguments: [String: Any] = [:]
            var code = "window.yearInMusic.open()"
            if let recap {
                guard let json = try? JSONEncoder().encode(recap),
                      let object = try? JSONSerialization.jsonObject(with: json) else {
                    showError()
                    return
                }
                arguments["snapshot"] = object
                code = "window.yearInMusic.open(snapshot)"
            }
            web.callAsyncJavaScript(code, arguments: arguments, in: nil, in: .page) { [weak self] result in
                if case .failure = result { self?.showError() }
            }
        case "style":
            light = payload["light"] as? Bool ?? false
            setNeedsStatusBarAppearanceUpdate()
        case "close":
            dismiss(animated: true)
        case "share":
            guard let encoded = payload["png"] as? String,
                  let bytes = Data(base64Encoded: encoded),
                  let image = UIImage(data: bytes), presentedViewController == nil else { return }
            let sheet = UIActivityViewController(activityItems: [image], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(
                x: view.bounds.width * 0.86, y: view.bounds.height * 0.91, width: 1, height: 1)
            present(sheet, animated: true)
        default: break
        }
    }
}
