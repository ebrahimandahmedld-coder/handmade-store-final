"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <div className="p-8"><p>العملية ماتمتش. راجع البيانات وحاول تاني.</p><button onClick={reset} className="btn mt-4">حاول تاني</button></div>;
}
