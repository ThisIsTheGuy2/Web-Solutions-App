"use client";

import { useState } from "react";
import { useQuery, useAction, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Search, Upload, RefreshCw, CheckCircle, ExternalLink, Globe } from "lucide-react";
import Papa from "papaparse";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});

  const candidates = useQuery(api.businesses.getCandidates) || [];
  const searchMaps = useAction(api.googleMaps.searchLocalBusinesses);
  const uploadCsv = useAction(api.csv.uploadCSV);
  const generateSite = useAction(api.websites.generateAndPushWebsite);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setIsSearching(true);
    try {
      await searchMaps({ query });
    } catch (err) {
      console.error(err);
      alert("Search failed. Check console for details.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const text = await file.text();
      const added = await uploadCsv({ csvData: text });
      alert(`Successfully uploaded ${added} businesses.`);
    } catch (err) {
      console.error(err);
      alert("Upload failed. Check console for details.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerate = async (businessId: string) => {
    setIsGenerating(prev => ({ ...prev, [businessId]: true }));
    try {
      await generateSite({ businessId });
      alert("Site generated and pushed to GitHub successfully!");
    } catch (err) {
      console.error(err);
      alert("Generation failed. Check console for details.");
    } finally {
      setIsGenerating(prev => ({ ...prev, [businessId]: false }));
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <Search className="w-8 h-8 text-blue-600" />
        Find Businesses
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Search Google Maps */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold mb-4">Search via Google Maps</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Plumbers in Cape Town"
              className="flex-1 border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {isSearching ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Search"}
            </button>
          </form>
          <p className="text-sm text-gray-500 mt-2">
            Finds businesses without websites and adds them as candidates.
          </p>
        </div>

        {/* Upload CSV */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold mb-4">Upload CSV</h2>
          <div className="flex items-center gap-4">
            <label className="flex-1 cursor-pointer bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg px-4 py-6 text-center hover:bg-gray-100 transition-colors">
              <Upload className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <span className="text-gray-600 font-medium">Select a CSV file</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>
          {isUploading && <p className="text-sm text-blue-600 mt-2">Uploading and parsing...</p>}
        </div>
      </div>

      {/* Candidate List */}
      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          Candidate Businesses
          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
            {candidates.length}
          </span>
        </h2>
        
        {candidates.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
            <Globe className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 text-lg">No candidates found yet.</p>
            <p className="text-gray-400">Search for businesses or upload a CSV to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-600">Business Name</th>
                  <th className="px-6 py-4 font-semibold text-gray-600">Address</th>
                  <th className="px-6 py-4 font-semibold text-gray-600">Contact</th>
                  <th className="px-6 py-4 font-semibold text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {candidates.map((business) => (
                  <tr key={business._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{business.name}</td>
                    <td className="px-6 py-4 text-gray-600">{business.address}</td>
                    <td className="px-6 py-4 text-gray-600">{business.contactPhone || "N/A"}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleGenerate(business._id)}
                        disabled={isGenerating[business._id]}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 text-sm font-medium flex items-center gap-2"
                      >
                        {isGenerating[business._id] ? (
                          <><RefreshCw className="w-4 h-4 animate-spin" /> Generating...</>
                        ) : (
                          <><Globe className="w-4 h-4" /> Generate Site</>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}