function Bar({ w }: { w: string }) {
  return <div className={`h-3.5 rounded-full bg-[var(--border)] ${w}`} />;
}

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6 animate-pulse">
      {children}
    </section>
  );
}

function SectionIndex({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div className="font-mono text-[11px] text-[var(--accent)] w-6 opacity-50">{label}</div>
      <div className="h-2.5 w-20 rounded-full bg-[var(--border)]" />
    </div>
  );
}

export default function SpecSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4 animate-pulse">
        <div className="h-5 w-52 rounded-full bg-[var(--border)]" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 rounded-[10px] bg-[var(--surface-2)]" />
          <div className="h-8 w-16 rounded-full bg-[var(--surface-2)]" />
          <div className="h-8 w-16 rounded-full bg-[var(--surface-2)]" />
          <div className="h-8 w-20 rounded-[10px] bg-[var(--surface-2)]" />
        </div>
      </div>

      {/* 1. Vision — accent-soft */}
      <section className="rounded-[18px] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-6 animate-pulse">
        <SectionIndex label="01" />
        <div className="flex flex-col gap-2.5">
          <Bar w="w-full" />
          <Bar w="w-11/12" />
          <Bar w="w-4/5" />
        </div>
      </section>

      {/* 2. Users */}
      <SectionCard>
        <SectionIndex label="02" />
        <div className="flex flex-col gap-2.5">
          <Bar w="w-full" />
          <Bar w="w-10/12" />
          <Bar w="w-3/4" />
        </div>
      </SectionCard>

      {/* 3. Features */}
      <SectionCard>
        <SectionIndex label="03" />
        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="h-2.5 w-28 rounded-full bg-[var(--border)] mb-3" />
            <div className="flex flex-col gap-2.5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-2 w-2 flex-shrink-0 rounded-full bg-[var(--accent-soft)]" />
                  <Bar w={i === 1 ? "w-10/12" : "w-full"} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="h-2.5 w-28 rounded-full bg-[var(--border)] mb-3" />
            <div className="flex flex-col gap-2.5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-2 w-2 flex-shrink-0 rounded-full bg-[var(--border-2)]" />
                  <Bar w={i === 2 ? "w-9/12" : "w-full"} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 4. Flows */}
      <SectionCard>
        <SectionIndex label="04" />
        <div className="flex flex-col gap-4">
          {[...Array(2)].map((_, fi) => (
            <div key={fi} className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-3)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-6 w-6 rounded-full bg-[var(--accent-soft)] flex-shrink-0" />
                <div className="h-3.5 w-36 rounded-full bg-[var(--border)]" />
                <div className="ml-auto h-5 w-20 rounded-full bg-[var(--good-soft)]" />
              </div>
              <div className="flex flex-col gap-2 mb-3 pl-2">
                {[...Array(3)].map((_, si) => (
                  <div key={si} className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-[6px] bg-[var(--accent-soft)] flex-shrink-0" />
                    <Bar w={si === 1 ? "w-10/12" : "w-full"} />
                  </div>
                ))}
              </div>
              <div className="rounded-[10px] bg-[var(--bad-soft)] border border-[var(--bad)] border-opacity-30 px-3 py-2 flex items-center gap-2">
                <div className="h-5 w-16 rounded-full bg-[var(--bad-soft)] flex-shrink-0" />
                <Bar w="w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. Architecture */}
      <SectionCard>
        <SectionIndex label="05" />
        <div className="flex flex-col gap-2.5">
          <Bar w="w-full" />
          <Bar w="w-11/12" />
          <Bar w="w-3/4" />
        </div>
      </SectionCard>

      {/* 6. Requirements */}
      <SectionCard>
        <SectionIndex label="06" />
        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="h-2.5 w-16 rounded-full bg-[var(--good-soft)] mb-3" />
            <div className="flex flex-col gap-2.5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full bg-[var(--good-soft)] flex-shrink-0" />
                  <Bar w={i === 2 ? "w-10/12" : "w-full"} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="h-2.5 w-24 rounded-full bg-[var(--bad-soft)] mb-3" />
            <div className="flex flex-col gap-2.5">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full bg-[var(--bad-soft)] flex-shrink-0" />
                  <Bar w={i === 1 ? "w-9/12" : "w-full"} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
