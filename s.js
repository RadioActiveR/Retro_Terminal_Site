document.addEventListener("DOMContentLoaded", () => {
  const terminal = document.querySelector(".terminal");

  const printLine = (text = "") => {
    const line = document.createElement("p");
    line.className = "output";
    terminal.appendChild(line);
    return line;
  };

  const typeLine = (text, callback) => {
    const line = printLine();
    let index = 0;

    const typeChar = () => {
      if (index > text.length) {
        terminal.classList.remove("typing");
        callback?.();
        return;
      }
      line.textContent = text.slice(0, index++);
      setTimeout(typeChar, Math.random() * 40 + 30);
    };

    terminal.classList.add("typing");
    typeChar();
  };

  const simulateTerminal = (lines, callback) => {
    if (!lines.length) return callback?.();
    typeLine(lines[0], () => simulateTerminal(lines.slice(1), callback));
  };

  const showDownload = (fileInfo) => {
    const btn = document.createElement("a");
    btn.href = "#";
    btn.textContent = "Download";
    btn.className = "download-btn";
    printLine().appendChild(btn);

    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      if (btn.classList.contains("clicked")) return;
      btn.textContent = "Downloading...";
      btn.classList.add("clicked");

      try {
        const res = await fetch("/data/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "download",
            file: fileInfo.file,
            session: fileInfo.session,
          }),
        });

        const data = await res.json();
        window.location.href = data.url;
      } catch {
        typeLine("Download failed.");
      }
    });
  };

  const showError = (msg) => simulateTerminal([msg]);

  const fileID = location.pathname.match(/^\/([a-zA-Z0-9_-]{16})\/?$/)?.[1];

  if (fileID) {
    document.title += ` - file: ${fileID}`;
    simulateTerminal([
      "MyTerminal.site - File Caching",
      `Fetching file id: ${fileID}`,
    ], async () => {
      try {
        const res = await fetch("/data/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "file", file: fileID }),
        });

        if (!res.ok) {
          const errors = {
            403: "403 - Session invalid. Please refresh.",
            404: "404 - File not found.",
            429: "429 - Rate limited.",
            500: "500 - Server error. Try later."
          };
          return showError(errors[res.status] || "Unknown error.");
        }

        const fileInfo = await res.json();
        const lines = [
          `You have requested: ${fileInfo.file}`,
          `Size: ${fileInfo.size} | Cached: ${fileInfo.date}`,
          `SHA1: ${fileInfo.sha}`
        ];
        simulateTerminal(lines, () => showDownload(fileInfo));
      } catch {
        showError("Failed to fetch file info.");
      }
    });
  } else if (location.pathname === "/") {
    document.title += " - Home";
    simulateTerminal([
      "MyTerminal.site - File Caching",
      "Private beta. Upload disabled.",
      "No logs are kept by this service.",
    ]);
  } else {
    document.title += " - 404";
    simulateTerminal([
      "MyTerminal.site - File Caching",
      "404 - File not found."
    ]);
  }
});
