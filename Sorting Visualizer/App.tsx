/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import SortingVisualizer from "./components/SortingVisualizer";

export default function App() {
  return (
    <div className="min-h-screen bg-zinc-50/50 selection:bg-zinc-900 selection:text-white">
      <main className="py-12">
        <SortingVisualizer />
      </main>
      
      <footer className="py-8 border-t border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-xs text-zinc-400 font-mono uppercase tracking-widest">
            Built with React, Tailwind CSS & Motion
          </p>
        </div>
      </footer>
    </div>
  );
}
