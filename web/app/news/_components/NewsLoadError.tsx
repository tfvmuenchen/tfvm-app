'use client';
import React from "react";


export function NewsLoadError(errorMessage: string) {
  return (
    <div className="error text-xl">
      <p>Bad news - couldn't load: {errorMessage}</p>
    </div>
  );
}
