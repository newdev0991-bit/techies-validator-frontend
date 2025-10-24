'use client';

import React, { useState } from 'react';
import Papa from 'papaparse';

export default function LeadValidatorUI() {
  const [data, setData] = useState(null);

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const seen = {};
    let unnamedCount = 1;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => {
        const trimmed = header?.trim() || "";
        if (!trimmed) {
          return `Unnamed_${unnamedCount++}`;
        }
        if (seen[trimmed]) {
          const idx = ++seen[trimmed];
          return `${trimmed}_${idx}`;
        }
        seen[trimmed] = 1;
        return trimmed;
      },
      complete: (results) => {
        const cleaned = results.data.map((row) => {
          Object.keys(row).forEach((key) => {
            if (key.startsWith("Unnamed_")) {
              delete row[key];
            }
          });
          return row;
        });

        setData(cleaned);
      },
    });
  };

  return (
    <div>
      <input type="file" accept=".csv" onChange={handleFileUpload} />
      {data && (
        <pre>{JSON.stringify(data, null, 2)}</pre>
      )}
    </div>
  );
}
