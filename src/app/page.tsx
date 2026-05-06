import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="p-8 max-w-4xl mx-auto flex-1">
      <h1 className="text-3xl font-bold mb-6">Local Business Website Generator</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Search & Scrape</h2>
          <p className="text-gray-600 mb-4">
            Search Google Maps for local businesses or upload a CSV file to find candidates without websites.
          </p>
          <Link 
            href="/search"
            className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Start Search
          </Link>
        </div>

        <div className="border rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Generate Sites</h2>
          <p className="text-gray-600 mb-4">
            Review candidate businesses and generate professional one-page websites instantly.
          </p>
          <Link 
            href="/generate"
            className="inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            View Candidates
          </Link>
        </div>
      </div>
    </div>
  );
}