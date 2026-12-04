import React from 'react';

// Renders the "how the score works" explainer and worked examples for a tool
// page. Content lives in src/data/toolPageContent.js (shared with prerender).
function ToolExplainer({ content }) {
  const { explainer } = content;

  return (
    <section id="how-it-works" className="section-spacing border-y border-border/60 bg-muted/20">
      <div className="content-container max-w-3xl">
        <div className="mb-8 text-center">
          <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">
            {explainer.eyebrow}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{explainer.heading}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
            {explainer.intro}
          </p>
        </div>

        <div className="space-y-6">
          {explainer.sections.map((section) => (
            <article key={section.heading} className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
              <h3 className="text-lg font-semibold text-foreground">{section.heading}</h3>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                  {paragraph}
                </p>
              ))}
              {section.list && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground md:text-base">
                  {section.list.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>

        <div id="examples" className="mt-10">
          <h2 className="text-center text-2xl font-semibold tracking-tight md:text-3xl">Examples</h2>
          <div className="mt-6 grid gap-4">
            {explainer.examples.map((example) => (
              <article key={example.title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h3 className="text-base font-semibold text-foreground">{example.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{example.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ToolExplainer;
