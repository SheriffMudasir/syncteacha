'use client';

import React, { useEffect, useState, useRef } from 'react';
import mermaid from 'mermaid';
import { generateImage } from '@/app/actions/generateLesson';
import { PhotoIcon, ChartBarIcon } from '@heroicons/react/24/outline';

// Declare plotly global type
declare global {
  interface Window {
    Plotly: any;
  }
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'loose',
  fontFamily: 'Inter'
});

// Mermaid initialization tracking flag (client-side only)
let mermaidInitialized = false;

export const MermaidBlock: React.FC<{ chart: string }> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    // Initialize mermaid on first use (client-side only)
    if (!mermaidInitialized && typeof window !== 'undefined') {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'neutral',
        securityLevel: 'loose',
        fontFamily: 'Inter'
      });
      mermaidInitialized = true;
    }

    if (containerRef.current && mermaidInitialized) {
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;

      // Clean the chart content - sometimes AI adds extra backticks or formatting
      let cleanChart = chart.trim();
      if (cleanChart.startsWith('```mermaid')) {
        cleanChart = cleanChart.replace(/^```mermaid\n?/, '').replace(/```$/, '').trim();
      }
      if (cleanChart.startsWith('```')) {
        cleanChart = cleanChart.replace(/^```\n?/, '').replace(/```$/, '').trim();
      }

      console.log('Rendering Mermaid chart:', cleanChart);

      mermaid.render(id, cleanChart).then(({ svg }) => {
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          setStatus('success');
        }
      }).catch(err => {
        console.error("Mermaid failed to render:", err, "Chart:", cleanChart);
        setStatus('error');
        setErrorMsg(err.message || 'Failed to render diagram');
      });
    }
  }, [chart]);

  if (status === 'loading') {
    return (
      <div className="my-6 p-6 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center gap-3">
        <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-gray-500">Rendering diagram...</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="my-6 p-4 bg-red-50 rounded-lg border border-red-200">
        <div className="text-red-600 font-medium mb-1">Diagram Error</div>
        <div className="text-red-500 text-sm">{errorMsg}</div>
        <details className="mt-2">
          <summary className="text-xs text-gray-500 cursor-pointer">Show raw code</summary>
          <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto">{chart}</pre>
        </details>
      </div>
    );
  }

  return (
    <div className="my-6 p-4 bg-white rounded-lg shadow-sm border border-gray-100 flex justify-center overflow-x-auto">
      <div ref={containerRef} className="w-full text-center" />
    </div>
  );
};

export const PlotBlock: React.FC<{ plotData: string }> = ({ plotData }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (containerRef.current && typeof window !== 'undefined' && window.Plotly) {
      try {
        const data = JSON.parse(plotData);
        const layout = {
          ...data.layout,
          autosize: true,
          margin: { t: 40, r: 20, b: 40, l: 40 }
        };

        window.Plotly.newPlot(containerRef.current, data.data, layout, { responsive: true });
      } catch (err) {
        console.error("Plotly render error:", err);
        setError("Failed to render graph");
      }
    }
  }, [plotData]);

  if (error) {
    return (
      <div className="my-6 p-4 bg-red-50 rounded-lg border border-red-200 text-red-600 text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="my-6 p-4 bg-white rounded-lg shadow-sm border border-gray-100">
      <div ref={containerRef} className="w-full" style={{ minHeight: '300px' }} />
    </div>
  );
};

export const ImageBlock: React.FC<{ prompt: string }> = ({ prompt }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchImage = async () => {
      setLoading(true);
      const url = await generateImage(prompt);
      if (mounted) {
        setImageUrl(url);
        setLoading(false);
      }
    };
    fetchImage();
    return () => { mounted = false; };
  }, [prompt]);

  return (
    <div className="my-6">
      {loading ? (
        <div className="w-full h-64 bg-gray-100 rounded-lg animate-pulse flex items-center justify-center text-gray-400 gap-2">
          <PhotoIcon className="w-6 h-6" />
          Generating illustration...
        </div>
      ) : imageUrl ? (
        <div className="rounded-lg overflow-hidden shadow-md border border-gray-200">
          <img src={imageUrl} alt={prompt} className="w-full h-auto object-cover max-h-96" />
          <div className="bg-gray-50 px-3 py-2 text-xs text-gray-500 border-t border-gray-200 truncate">
            Generated: {prompt}
          </div>
        </div>
      ) : (
        <div className="w-full h-64 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200">
          Failed to load image.
        </div>
      )}
    </div>
  );
};
