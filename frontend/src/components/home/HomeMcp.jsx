import { Braces, Cable, Layers3, ListTodo, LockKeyhole, MessageSquare, Monitor, Swords } from "lucide-react";
import { useInViewOnce } from "./useInViewOnce";

const prompts = [
  "Organize my tasks for next week and prioritize my overdue work.",
  "Summarize my productivity this month and show my longest streak.",
  "Which of my troops and heroes still need upgrades?",
];

function McpNode({ icon: Icon, title, detail }) {
  return (
    <div className="home-mcp__node">
      <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {detail && <span>{detail}</span>}
      </div>
    </div>
  );
}

function McpArchitecture() {
  const [ref, entered] = useInViewOnce();

  return (
    <figure ref={ref} className="home-mcp__diagram" data-entered={entered} aria-labelledby="mcp-diagram-caption">
      <figcaption id="mcp-diagram-caption">How both interfaces would connect</figcaption>
      <p className="sr-only">
        The web app uses the existing REST API. In the proposed architecture, compatible external AI assistants
        would use an MCP server. Both paths apply access controls and use shared TrackHub business logic for
        task management and player data.
      </p>
      <div className="home-mcp__flow" aria-hidden="true">
        <div className="home-mcp__lane">
          <span className="home-mcp__status">Existing</span>
          <McpNode icon={Monitor} title="Web application" />
          <span className="home-mcp__connection" />
          <McpNode icon={Braces} title="REST API" detail="Session & task ownership" />
          <span className="home-mcp__merge" />
        </div>
        <div className="home-mcp__lane home-mcp__lane--planned">
          <span className="home-mcp__status">Planned</span>
          <McpNode icon={MessageSquare} title="External AI assistants" />
          <span className="home-mcp__connection" />
          <McpNode icon={Cable} title="MCP server" detail="Linked account & scopes" />
          <span className="home-mcp__merge" />
        </div>
        <div className="home-mcp__core">
          <McpNode icon={Layers3} title="Shared TrackHub business logic" />
          <div className="home-mcp__capabilities">
            <span><ListTodo size={17} /> Task management</span>
            <span><Swords size={17} /> Player data</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

export default function HomeMcp() {
  return (
    <section className="home-mcp" aria-labelledby="mcp-title">
      <div className="home-shell home-section">
        <div className="home-section-heading home-mcp__heading">
          <p className="home-mcp__eyebrow">Planned · Model Context Protocol</p>
          <h2 id="mcp-title">Beyond the browser.</h2>
          <p>
            One platform. Multiple ways to interact. A planned MCP integration would let compatible
            AI assistants work with TrackHub through permissions you control.
          </p>
        </div>
        <div className="home-mcp__body">
          <McpArchitecture />
          <div className="home-mcp__examples">
            <h3>What you could ask</h3>
            <ul role="list">
              {prompts.map((prompt) => <li key={prompt}><q>{prompt}</q></li>)}
            </ul>
            <p className="home-mcp__access">
              <LockKeyhole size={21} strokeWidth={1.75} aria-hidden="true" />
              <span><strong>Access you control</strong> The plan includes secure account linking, scoped permissions, and the ability to revoke access.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
