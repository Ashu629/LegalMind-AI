import { useState } from 'react'
import './App.css'

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      alert("Please upload a file first!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);

    try {
      const res = await fetch("https://legalmind-backend-eed7.onrender.com/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data.analysis || data);
    } catch (error) {
      console.error(error);
      alert("Error connecting to backend");
    }

    setLoading(false);
  };

  const getRiskColor = (risk) => {
    if (risk === "high") return "bg-red-500";
    if (risk === "medium") return "bg-yellow-400";
    return "bg-green-500";
  };
  const calculateRiskScore = () => {
    if (!result || result.is_contract === false) return 0;

    let score = 0;

    result.forEach((item) => {
      if (item.risk_level === "high") score += 3;
      else if (item.risk_level === "medium") score += 2;
      else score += 1;
    });

    return score;
  };
  const getHighlightColor = (risk) => {
    if (risk === "high") return "bg-red-500/30";
    if (risk === "medium") return "bg-yellow-400/30";
    return "bg-green-500/30";
  };

  return (
    <div className="min-h-screen  text-white bg-linear-to-br from-gray-900 via-black to-gray-900 flex flex-col items-center p-6">

      {/* Title */}
      <h1 className="text-5xl font-extrabold mb-6 text-center text-white drop-shadow-[0_0_20px_rgba(59,130,246,0.8)]">
        ⚖️ LegalMind AI
      </h1>
      <p className="text-gray-400 mb-8 text-center max-w-xl">
        Upload your contract and get instant AI-powered risk analysis and clause insights.
      </p>

      {/* Upload Card */}
      <div className="bg-gray-800/80 backdrop-blur p-8 rounded-2xl shadow-xl w-full max-w-xl text-center border border-gray-700">

        <label className="block border-2 border-dashed border-gray-600 p-6 rounded-xl cursor-pointer hover:border-blue-400 transition-all">

          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />

          <p className="text-gray-300">
            {file ? file.name : "Drag & drop or click to upload"}
          </p>

        </label>

        <button
          onClick={handleUpload}
          className="mt-6 bg-blue-500 px-6 py-2 rounded-lg hover:bg-blue-600 transition-all transform hover:scale-105"
        >
          Analyze Contract
        </button>

        {loading && (
          <div className="mt-4 animate-spin h-6 w-6 border-2 border-blue-400 border-t-transparent rounded-full mx-auto"></div>
        )}

      </div>

      {result && result.is_contract !== false && (
        <div className="w-full max-w-3xl mb-6">

          <h2 className="text-2xl font-bold mb-2 text-blue-400">
            📊 Overall Risk Score
          </h2>

          <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              className="h-4 bg-linear-to-r from-green-400 via-yellow-400 to-red-500 transition-all"
              style={{
                width: `${Math.min(calculateRiskScore() * 10, 100)}%`,
              }}
            ></div>
          </div>

          <p className="text-blue-300 mt-2 font-semibold text-lg">
            Score: {calculateRiskScore()}
          </p>
        </div>
      )}

      {result && result.is_contract !== false && (
        <div className="w-full max-w-3xl bg-gray-900/80 p-5 rounded-xl border border-gray-700 mb-6">

          <h2 className="text-lg font-semibold mb-3 text-white">
            📄 Document Highlights
          </h2>

          <div className="space-y-2">
            {result.map((item, index) => (
              <p
                key={index}
                className={`p-2 rounded ${getHighlightColor(item.risk_level)}`}
              >
                {item.risky_text}
              </p>
            ))}
          </div>

        </div>
      )}

      {/* Results */}
      {result && (
        <div className="mt-10 w-full max-w-3xl">

          {/* Non-contract */}
          {result.is_contract === false ? (
            <div className="bg-red-600 p-4 rounded-lg text-center shadow-lg">
              {result.message}
            </div>
          ) : (
            result.map((item, index) => (
              <div
                key={index}
                className="bg-gray-800/80 p-5 rounded-xl mb-4 shadow-lg border border-gray-700 hover:scale-[1.02] transition-all"
              >
                <div className="flex justify-between items-center">
                  <h2
                    className={`text-xl font-bold tracking-wide ${item.risk_level === "high"
                      ? "text-red-400"
                      : item.risk_level === "medium"
                        ? "text-yellow-300"
                        : "text-green-400"
                      }`}
                  >
                    {item.clause_type}
                  </h2>

                  <span
                    className={`px-3 py-1 rounded-full text-black text-sm ${getRiskColor(
                      item.risk_level
                    )}`}
                  >
                    {item.risk_level}
                  </span>
                </div>

                <p className="mt-3 text-gray-300">
                  {item.explanation}
                </p>

                <p className="mt-2 text-sm text-gray-400 italic">
                  "{item.risky_text}"
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App
