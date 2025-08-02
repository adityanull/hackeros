import React, { useState, useRef, useEffect } from "react";

const COMMANDS = {
  help: "Available commands: help, ls, whoami, clear, echo, cd, sudo rm -rf /, open matrix, open notepad, close notepad, open browser, close browser, open calculator, close calculator, open game, close game, hack the planet, fortune, motd, exit",
  ls: {
    "/": "home  bin  etc  matrix.sh browser calculator game",
    "/home": "notes.txt  secrets.txt",
    "/bin": "bash  nano  hack.sh",
    "/etc": "passwd  hosts",
  },
  whoami: "adityajha@hackerOS",
};

const initialDir = "/";

export default function Terminal() {
  const [history, setHistory] = useState([
    "Welcome to HackerOS! Type 'help' to get started.",
  ]);
  const [input, setInput] = useState("");
  const [currentDir, setCurrentDir] = useState(initialDir);
  const [matrixMode, setMatrixMode] = useState(false);
  const [notepadOpen, setNotepadOpen] = useState(false);
  const [notepadText, setNotepadText] = useState("");
  const [browserOpen, setBrowserOpen] = useState(false);
  const [browserUrl, setBrowserUrl] = useState("https://www.google.com");
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [calcResult, setCalcResult] = useState("");
  const [gameOpen, setGameOpen] = useState(false);
  const [gameMsg, setGameMsg] = useState("Guess a number between 1 and 10!");
  const [gameNumber, setGameNumber] = useState(Math.ceil(Math.random() * 10));
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isTyping) inputRef.current?.focus();
  }, [history, isTyping]);

  // Matrix rain effect (simple version)
  useEffect(() => {
    let interval;
    if (matrixMode) {
      document.body.style.background = "black";
      let matrixDiv = document.createElement("div");
      matrixDiv.id = "matrix-rain";
      matrixDiv.style.position = "fixed";
      matrixDiv.style.top = 0;
      matrixDiv.style.left = 0;
      matrixDiv.style.width = "100vw";
      matrixDiv.style.height = "100vh";
      matrixDiv.style.pointerEvents = "none";
      matrixDiv.style.zIndex = 0;
      document.body.appendChild(matrixDiv);

      const columns = Math.floor(window.innerWidth / 20);
      const drops = Array(columns).fill(1);

      interval = setInterval(() => {
        matrixDiv.innerHTML = "";
        for (let i = 0; i < columns; i++) {
          let span = document.createElement("span");
          span.style.position = "absolute";
          span.style.left = `${i * 20}px`;
          span.style.top = `${drops[i] * 20}px`;
          span.style.color = "#00ff00";
          span.style.fontFamily = "monospace";
          span.style.fontSize = "20px";
          span.innerText = String.fromCharCode(0x30a0 + Math.random() * 96);
          matrixDiv.appendChild(span);
          drops[i]++;
          if (drops[i] * 20 > window.innerHeight && Math.random() > 0.975) {
            drops[i] = 0;
          }
        }
      }, 100);
    } else {
      let matrixDiv = document.getElementById("matrix-rain");
      if (matrixDiv) matrixDiv.remove();
      document.body.style.background = "";
    }
    return () => {
      clearInterval(interval);
      let matrixDiv = document.getElementById("matrix-rain");
      if (matrixDiv) matrixDiv.remove();
      document.body.style.background = "";
    };
  }, [matrixMode]);

  // Typing animation for output
  const typeOutput = (cmd, output) => {
    setIsTyping(true);
    let i = 0;
    let typed = "";
    setHistory((prev) => [...prev, `${currentDir} $ ${cmd}`, ""]);
    const type = () => {
      if (i < output.length) {
        typed += output[i];
        setHistory((prev) => [...prev.slice(0, -1), typed]);
        i++;
        setTimeout(type, 10); // typing speed
      } else {
        setIsTyping(false);
      }
    };
    type();
  };

  // Main command handler
  const handleCommand = (cmd) => {
    let output = "";
    const [command, ...args] = cmd.trim().split(" ");
    if (command === "clear") {
      setHistory([]);
      return;
    } else if (command === "echo") {
      output = args.join(" ");
    } else if (command === "ls") {
      output = COMMANDS.ls[currentDir] || COMMANDS.ls["/"];
    } else if (command === "cd") {
      const dir = args[0];
      if (dir && COMMANDS.ls[`/${dir}`]) {
        setCurrentDir(`/${dir}`);
        output = `Changed directory to /${dir}`;
      } else if (dir === ".." || dir === "/") {
        setCurrentDir("/");
        output = "Changed directory to /";
      } else {
        output = `No such directory: ${dir}`;
      }
    } else if (command === "whoami") {
      output = COMMANDS.whoami;
    } else if (command === "help") {
      output = COMMANDS.help;
    } else if (command === "sudo" && args.join(" ") === "rm -rf /") {
      output = "💥 SYSTEM MELTDOWN INITIATED! 💥";
      setTimeout(() => {
        setHistory(["Welcome to HackerOS! Type 'help' to get started."]);
        setCurrentDir("/");
        setMatrixMode(false);
        setNotepadOpen(false);
        setBrowserOpen(false);
        setCalculatorOpen(false);
        setGameOpen(false);
      }, 1500);
    } else if (command === "open" && args[0] === "matrix") {
      setMatrixMode(true);
      output = "Matrix mode activated!";
    } else if (command === "exit") {
      output = "Goodbye! Closing terminal...";
      setTimeout(() => {
        setHistory(["Welcome to HackerOS! Type 'help' to get started."]);
        setCurrentDir("/");
        setMatrixMode(false);
        setNotepadOpen(false);
        setBrowserOpen(false);
        setCalculatorOpen(false);
        setGameOpen(false);
      }, 1500);
    } else if (command === "open" && args[0] === "notepad") {
      setNotepadOpen(true);
      output =
        "Notepad opened. Type your notes below. Type 'close notepad' to exit.";
    } else if (command === "close" && args[0] === "notepad") {
      setNotepadOpen(false);
      output = "Notepad closed.";
    } else if (command === "open" && args[0] === "browser") {
      setBrowserOpen(true);
      output =
        "Browser opened. Type a URL below and press Enter. Type 'close browser' to exit.";
    } else if (command === "close" && args[0] === "browser") {
      setBrowserOpen(false);
      output = "Browser closed.";
    } else if (command === "open" && args[0] === "calculator") {
      setCalculatorOpen(true);
      output =
        "Calculator opened. Type an expression below and press Enter. Type 'close calculator' to exit.";
    } else if (command === "close" && args[0] === "calculator") {
      setCalculatorOpen(false);
      output = "Calculator closed.";
    } else if (command === "open" && args[0] === "game") {
      setGameOpen(true);
      setGameMsg("Guess a number between 1 and 10!");
      setGameNumber(Math.ceil(Math.random() * 10));
      output = "Game opened. Type your guess below. Type 'close game' to exit.";
    } else if (command === "close" && args[0] === "game") {
      setGameOpen(false);
      output = "Game closed.";
    } else if (cmd === "hack the planet") {
      output = "🌎 HACKING THE PLANET... ACCESS GRANTED!";
    } else if (cmd === "fortune") {
      const fortunes = [
        "You will write bug-free code today.",
        "A wild merge conflict appears!",
        "The cake is a lie.",
        "sudo make me a sandwich.",
        "You are the chosen one.",
      ];
      output = fortunes[Math.floor(Math.random() * fortunes.length)];
    } else if (cmd === "motd") {
      output = "Message of the day: Stay curious, keep hacking!";
    } else {
      output = `Command not found: ${command}`;
    }
    typeOutput(cmd, output);
  };

  // Unified input handler for all apps and commands
  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() === "" || isTyping) return;

    // Always allow closing apps
    if (input.trim().toLowerCase() === "close notepad") {
      setNotepadOpen(false);
      typeOutput(input, "Notepad closed.");
      setInput("");
      return;
    }
    if (input.trim().toLowerCase() === "close browser") {
      setBrowserOpen(false);
      typeOutput(input, "Browser closed.");
      setInput("");
      return;
    }
    if (input.trim().toLowerCase() === "close calculator") {
      setCalculatorOpen(false);
      typeOutput(input, "Calculator closed.");
      setInput("");
      return;
    }
    if (input.trim().toLowerCase() === "close game") {
      setGameOpen(false);
      typeOutput(input, "Game closed.");
      setInput("");
      return;
    }

    // Handle browser input
    if (browserOpen && input.startsWith("http")) {
      setBrowserUrl(input);
      setInput("");
      return;
    }

    // Handle calculator input
    if (calculatorOpen && input.trim() !== "") {
      try {
        // eslint-disable-next-line no-eval
        setCalcResult(eval(input));
      } catch {
        setCalcResult("Error");
      }
      setInput("");
      return;
    }

    // Handle game input
    if (gameOpen && input.trim() !== "") {
      const guess = parseInt(input.trim());
      if (isNaN(guess)) {
        setGameMsg("Please enter a number between 1 and 10!");
      } else if (guess === gameNumber) {
        setGameMsg("🎉 Correct! You win! Type 'close game' to exit.");
      } else {
        setGameMsg("❌ Wrong! Try again.");
      }
      setInput("");
      return;
    }

    handleCommand(input);
    setInput("");
  };

  return (
    <div className="bg-black text-green-400 font-mono h-[80vh] w-full max-w-2xl mx-auto p-4 rounded shadow-lg overflow-y-auto relative z-10">
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto mb-2">
          {history.map((line, idx) => (
            <div key={idx} className="whitespace-pre-wrap">
              {line}
            </div>
          ))}

          {notepadOpen && (
            <div className="bg-gray-900 text-green-400 p-4 mb-2 rounded">
              <div className="mb-2">📝 Notepad (type your notes below):</div>
              <textarea
                className="w-full h-32 bg-black text-green-400 p-2 rounded"
                value={notepadText}
                onChange={(e) => setNotepadText(e.target.value)}
                placeholder="Type here..."
              />
            </div>
          )}

          {browserOpen && (
            <div className="bg-gray-900 text-green-400 p-4 mb-2 rounded">
              <div className="mb-2">
                🌐 Fake Browser (type a URL below and press Enter):
              </div>
              <input
                className="w-full bg-black text-green-400 p-2 rounded mb-2"
                value={browserUrl}
                onChange={(e) => setBrowserUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setBrowserUrl(e.target.value);
                }}
                placeholder="https://www.google.com"
              />
              <div className="w-full h-40 bg-black rounded border border-green-700 overflow-hidden">
                <iframe
                  title="Fake Browser"
                  src={browserUrl}
                  className="w-full h-full"
                  style={{ pointerEvents: "none" }}
                />
              </div>
            </div>
          )}

          {calculatorOpen && (
            <div className="bg-gray-900 text-green-400 p-4 mb-2 rounded">
              <div className="mb-2">
                🧮 Calculator (type an expression below and press Enter):
              </div>
              <input
                className="w-full bg-black text-green-400 p-2 rounded mb-2"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="2+2"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (input.trim() !== "") {
                      try {
                        // eslint-disable-next-line no-eval
                        setCalcResult(eval(input));
                      } catch {
                        setCalcResult("Error");
                      }
                      setInput("");
                    }
                  }
                }}
              />
              <div>Result: {calcResult}</div>
            </div>
          )}

          {gameOpen && (
            <div className="bg-gray-900 text-green-400 p-4 mb-2 rounded">
              <div className="mb-2">
                🎮 Mini Game: Guess a number between 1 and 10!
              </div>
              <div>{gameMsg}</div>
            </div>
          )}
        </div>
        <form onSubmit={handleSubmit} className="flex items-center">
          <span className="mr-2">{currentDir} $</span>
          <input
            ref={inputRef}
            className="bg-black outline-none text-green-400 flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoFocus
            autoComplete="off"
            disabled={isTyping}
          />
          <span className="animate-pulse ml-1">|</span>
        </form>
      </div>
    </div>
  );
}
