"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { CheckCircle, ExternalLink, Globe } from "lucide-react";

export default function GeneratePage() {
  const generatedSites = useQuery(api.businesses.getByStatus, { status: "generated" }) || [];

  return (
    <div className="p-8 max-w-6xl mx-auto flex-1">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <CheckCircle className="w-8 h-8 text-green-600" />
        Generated Websites
      </h1>

      <p className="text-gray-600 mb-8 text-lg">
        Review businesses that have successfully had their websites generated and pushed to GitHub.
      </p>

      {generatedSites.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <Globe className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 text-lg">No generated sites yet.</p>
          <p className="text-gray-400">Go to the search page to find candidates and generate sites.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {generatedSites.map((site) => (
            <div key={site._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2 text-gray-900 line-clamp-1">{site.name}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 min-h-[40px]">
                  {site.address}
                </p>
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
                    <CheckCircle className="w-4 h-4" /> Generated
                  </span>
                  {site.generatedSiteUrl && (
                    <a 
                      href={site.generatedSiteUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      View Code <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}