/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, RotateCcw, Pause, SkipForward, SkipBack, Settings2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { bubbleSort, selectionSort, insertionSort, mergeSort, SortStep } from "@/src/lib/sorting-algorithms";

const ALGORITHMS = {
  bubble: { name: "Bubble Sort", fn: bubbleSort, complexity: "O(n²)", space: "O(1)", description: "Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order." },
  selection: { name: "Selection Sort", fn: selectionSort, complexity: "O(n²)", space: "O(1)", description: "Divides the input list into two parts: a sorted sublist of items built up from left to right and a sublist of the remaining unsorted items." },
  insertion: { name: "Insertion Sort", fn: insertionSort, complexity: "O(n²)", space: "O(1)", description: "Builds the final sorted array one item at a time. It is much less efficient on large lists than more advanced algorithms." },
  merge: { name: "Merge Sort", fn: mergeSort, complexity: "O(n log n)", space: "O(n)", description: "An efficient, stable, comparison-based, divide and conquer sorting algorithm. Most implementations produce a stable sort." },
};

export default function SortingVisualizer() {
  const [array, setArray] = useState<number[]>([]);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [arraySize, setArraySize] = useState(20);
  const [algorithm, setAlgorithm] = useState<keyof typeof ALGORITHMS>("bubble");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const generateArray = useCallback(() => {
    const newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 90) + 10);
    setArray(newArray);
    setSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);
  }, [arraySize]);

  useEffect(() => {
    generateArray();
  }, [generateArray]);

  const startSorting = () => {
    if (steps.length === 0) {
      const newSteps = ALGORITHMS[algorithm].fn(array);
      setSteps(newSteps);
      setCurrentStep(0);
    }
    setIsPlaying(true);
  };

  const pauseSorting = () => {
    setIsPlaying(false);
  };

  const resetSorting = () => {
    generateArray();
  };

  useEffect(() => {
    if (isPlaying && currentStep < steps.length - 1) {
      timerRef.current = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, 101 - speed);
    } else if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStep, steps, speed]);

  const currentData = steps.length > 0 ? steps[currentStep] : { array, comparing: [], swapping: [], sorted: [] };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-6xl mx-auto font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">SortFlow</h1>
          <p className="text-zinc-500 text-sm">Visualize and understand sorting algorithms in real-time.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs px-2 py-1">
            Complexity: {ALGORITHMS[algorithm].complexity}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs px-2 py-1">
            Space: {ALGORITHMS[algorithm].space}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Controls Sidebar */}
        <Card className="lg:col-span-1 border-zinc-200 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Settings2 className="w-4 h-4" /> Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Algorithm</label>
              <Select value={algorithm} onValueChange={(v: any) => { setAlgorithm(v); setSteps([]); setCurrentStep(0); setIsPlaying(false); }}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select algorithm" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ALGORITHMS).map(([key, value]) => (
                    <SelectItem key={key} value={key}>{value.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Array Size</label>
                  <span className="text-xs font-mono text-zinc-400">{arraySize}</span>
                </div>
                <Slider 
                  value={[arraySize]} 
                  onValueChange={(v: any) => setArraySize(Array.isArray(v) ? v[0] : v)} 
                  min={10} 
                  max={100} 
                  step={1}
                  disabled={isPlaying}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Speed</label>
                  <span className="text-xs font-mono text-zinc-400">{speed}%</span>
                </div>
                <Slider 
                  value={[speed]} 
                  onValueChange={(v: any) => setSpeed(Array.isArray(v) ? v[0] : v)} 
                  min={1} 
                  max={100} 
                  step={1}
                />
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {!isPlaying ? (
                  <Button onClick={startSorting} className="w-full bg-zinc-900 text-white hover:bg-zinc-800">
                    <Play className="w-4 h-4 mr-2" /> Start
                  </Button>
                ) : (
                  <Button onClick={pauseSorting} variant="outline" className="w-full">
                    <Pause className="w-4 h-4 mr-2" /> Pause
                  </Button>
                )}
                <Button onClick={resetSorting} variant="outline" className="w-full">
                  <RotateCcw className="w-4 h-4 mr-2" /> Reset
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="flex-1"
                  disabled={currentStep === 0 || isPlaying}
                  onClick={() => setCurrentStep(prev => prev - 1)}
                >
                  <SkipBack className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="flex-1"
                  disabled={currentStep >= steps.length - 1 || isPlaying || steps.length === 0}
                  onClick={() => setCurrentStep(prev => prev + 1)}
                >
                  <SkipForward className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Visualization Area */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="border-zinc-200 shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="h-[400px] w-full bg-zinc-50 flex items-end justify-center gap-1 p-6 relative">
                <AnimatePresence mode="popLayout">
                  {currentData.array.map((value, idx) => {
                    const isComparing = currentData.comparing.includes(idx);
                    const isSwapping = currentData.swapping.includes(idx);
                    const isSorted = currentData.sorted.includes(idx);

                    let bgColor = "bg-zinc-300";
                    if (isComparing) bgColor = "bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)] z-10";
                    if (isSwapping) bgColor = "bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)] z-10";
                    if (isSorted) bgColor = "bg-emerald-500";

                    return (
                      <motion.div
                        key={`${idx}-${value}`}
                        layout
                        initial={{ opacity: 0, scaleY: 0 }}
                        animate={{ opacity: 1, scaleY: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                          duration: 0.2
                        }}
                        className={`w-full rounded-t-sm transition-colors duration-150 ${bgColor}`}
                        style={{ height: `${value}%` }}
                      >
                        {arraySize <= 25 && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold text-zinc-400">
                            {value}
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                
                {/* Legend */}
                <div className="absolute bottom-4 left-4 flex gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-zinc-300 rounded-full" />
                    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-tighter">Unsorted</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-amber-400 rounded-full" />
                    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-tighter">Comparing</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-rose-500 rounded-full" />
                    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-tighter">Swapping</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-tighter">Sorted</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Info Section */}
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-zinc-100 p-1">
              <TabsTrigger value="description" className="text-xs uppercase tracking-wider font-semibold">Description</TabsTrigger>
              <TabsTrigger value="stats" className="text-xs uppercase tracking-wider font-semibold">Stats</TabsTrigger>
            </TabsList>
            <TabsContent value="description">
              <Card className="border-zinc-200 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Info className="w-4 h-4" /> About {ALGORITHMS[algorithm].name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {ALGORITHMS[algorithm].description}
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="stats">
              <Card className="border-zinc-200 shadow-sm">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="space-y-1">
                      <p className="text-[10px] font-medium text-zinc-500 uppercase">Steps</p>
                      <p className="text-xl font-mono font-bold text-zinc-900">{currentStep} / {steps.length > 0 ? steps.length - 1 : 0}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-medium text-zinc-500 uppercase">Array Size</p>
                      <p className="text-xl font-mono font-bold text-zinc-900">{arraySize}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-medium text-zinc-500 uppercase">Status</p>
                      <p className="text-xl font-mono font-bold text-zinc-900">
                        {isPlaying ? "Running" : currentStep >= steps.length - 1 && steps.length > 0 ? "Done" : "Idle"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
