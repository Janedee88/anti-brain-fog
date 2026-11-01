// Prüfwerkzeug für macOS: lädt eine Seite in einer echten WebKit-Engine (wie Safari), führt ein Test-Skript aus
// und speichert auf Wunsch Bilder. Das Skript meldet Bilder mit `await webkit.messageHandlers.bild.postMessage('name')`.
//
// Bauen:   swiftc -O tests/browser/harness.swift -o /tmp/harness -framework AppKit -framework WebKit
// Starten: /tmp/harness <url> <skript.js> <bilder-ordner> [breite] [höhe]
// Das Skript ist der Rumpf einer async-Funktion und gibt am Ende einen Text zurück (siehe szenario-*.js).
import AppKit
import WebKit

final class Pruefer: NSObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    let webView: WKWebView
    let fenster: NSWindow
    let skript: String
    let ordner: String

    init(breite: Double, hoehe: Double, skript: String, ordner: String) {
        let konfig = WKWebViewConfiguration()
        konfig.websiteDataStore = .nonPersistent() // jede Prüfung startet mit leerem Speicher
        konfig.userContentController.addUserScript(WKUserScript(source: """
            window.__fehler = [];
            window.addEventListener('error', e => window.__fehler.push('Fehler: ' + e.message + ' (' + (e.filename || '').split('/').pop() + ':' + e.lineno + ')'));
            window.addEventListener('unhandledrejection', e => window.__fehler.push('Versprechen: ' + (e.reason && e.reason.message || e.reason)));
            const alt = console.error; console.error = (...a) => { window.__fehler.push('console.error: ' + a.join(' ')); alt(...a); };
            """, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView = WKWebView(frame: NSRect(x: 0, y: 0, width: breite, height: hoehe), configuration: konfig)
        fenster = NSWindow(contentRect: NSRect(x: 40, y: 40, width: breite, height: hoehe), styleMask: [.borderless], backing: .buffered, defer: false)
        fenster.contentView = webView
        fenster.alphaValue = 0.01 // praktisch unsichtbar, wird aber normal gezeichnet und nicht gedrosselt
        fenster.level = .floating
        // Gilt das Fenster als verdeckt (z. B. hinter anderen Fenstern), meldet WebKit „hidden“ und hält
        // requestAnimationFrame an. Dann hängen Spiele, die am Zeichentakt laufen. Für den Test abschalten.
        let aus = Selector(("_setWindowOcclusionDetectionEnabled:"))
        if webView.responds(to: aus) {
            typealias Setter = @convention(c) (AnyObject, Selector, Bool) -> Void
            unsafeBitCast(webView.method(for: aus), to: Setter.self)(webView, aus, false)
        }
        self.skript = skript
        self.ordner = ordner
        super.init()
        konfig.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "bild")
        webView.navigationDelegate = self
    }

    func userContentController(_ c: WKUserContentController, didReceive nachricht: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        let name = (nachricht.body as? String) ?? "bild"
        webView.takeSnapshot(with: WKSnapshotConfiguration()) { bild, fehler in
            if let bild = bild, let tiff = bild.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
               let png = rep.representation(using: .png, properties: [:]) {
                do { try png.write(to: URL(fileURLWithPath: self.ordner + "/" + name + ".png")) }
                catch { FileHandle.standardError.write("Bild \(name) nicht gespeichert: \(error)\n".data(using: .utf8)!) }
            } else {
                FileHandle.standardError.write("Bild \(name) nicht aufgenommen: \(String(describing: fehler))\n".data(using: .utf8)!)
            }
            replyHandler("ok", nil)
        }
    }

    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        webView.callAsyncJavaScript(skript, arguments: [:], in: nil, in: .page) { ergebnis in
            switch ergebnis {
            case .success(let wert): print(wert)
            case .failure(let fehler): print("PRÜFERFEHLER: \(fehler)")
            }
            exit(0)
        }
    }

    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        print("SEITE NICHT ERREICHBAR: \(e.localizedDescription)")
        exit(3)
    }
}

let a = CommandLine.arguments
guard a.count >= 4, let url = URL(string: a[1]), let text = try? String(contentsOfFile: a[2], encoding: .utf8) else {
    print("Aufruf: harness <url> <skript.js> <bilder-ordner> [breite] [höhe]")
    exit(1)
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let pruefer = Pruefer(breite: a.count > 4 ? Double(a[4]) ?? 390 : 390, hoehe: a.count > 5 ? Double(a[5]) ?? 844 : 844, skript: text, ordner: a[3])
pruefer.fenster.orderFrontRegardless()
pruefer.webView.load(URLRequest(url: url))
DispatchQueue.main.asyncAfter(deadline: .now() + 900) { print("ZEITÜBERSCHREITUNG"); exit(2) }
app.run()
