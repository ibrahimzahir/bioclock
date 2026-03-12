"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { useState, useEffect } from "react";

export interface SpecificationItem {
  key: string;
  value: string;
}

interface SpecificationInputProps {
  value: string; // JSON string of SpecificationItem[]
  onChange: (value: string) => void;
  placeholder?: { key?: string; value?: string };
}

export function SpecificationInput({ 
  value, 
  onChange,
  placeholder = { key: "e.g. Display", value: "e.g. 14\" Retina XDR" }
}: SpecificationInputProps) {
  // Parse JSON string to array
  const parseSpecs = (jsonStr: string): SpecificationItem[] => {
    if (!jsonStr) return [{ key: "", value: "" }];
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // If not valid JSON, try to parse as old format text
    }
    return [{ key: "", value: "" }];
  };

  const [specs, setSpecs] = useState<SpecificationItem[]>(() => parseSpecs(value));

  // Sync with external value changes
  useEffect(() => {
    setSpecs(parseSpecs(value));
  }, [value]);

  const updateSpecs = (newSpecs: SpecificationItem[]) => {
    setSpecs(newSpecs);
    // Filter out empty rows before saving
    const validSpecs = newSpecs.filter(s => s.key.trim() || s.value.trim());
    onChange(validSpecs.length > 0 ? JSON.stringify(validSpecs) : "");
  };

  const addRow = () => {
    updateSpecs([...specs, { key: "", value: "" }]);
  };

  const removeRow = (index: number) => {
    if (specs.length === 1) {
      updateSpecs([{ key: "", value: "" }]);
    } else {
      updateSpecs(specs.filter((_, i) => i !== index));
    }
  };

  const updateRow = (index: number, field: "key" | "value", newValue: string) => {
    const newSpecs = [...specs];
    newSpecs[index] = { ...newSpecs[index], [field]: newValue };
    updateSpecs(newSpecs);
  };

  return (
    <div className="space-y-3 border rounded-lg p-4 bg-muted/20">
      {/* Header */}
      <div className="grid grid-cols-[1fr_1fr_40px] gap-2 text-xs font-medium text-muted-foreground px-1">
        <span>Label</span>
        <span>Value</span>
        <span></span>
      </div>
      
      {/* Rows */}
      <div className="space-y-2">
        {specs.map((spec, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_40px] gap-2 group">
            <Input
              placeholder={placeholder.key}
              value={spec.key}
              onChange={(e) => updateRow(index, "key", e.target.value)}
              className="text-sm"
            />
            <Input
              placeholder={placeholder.value}
              value={spec.value}
              onChange={(e) => updateRow(index, "value", e.target.value)}
              className="text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeRow(index)}
              className="h-10 w-10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Add Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addRow}
        className="w-full mt-2"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Specification
      </Button>
    </div>
  );
}
