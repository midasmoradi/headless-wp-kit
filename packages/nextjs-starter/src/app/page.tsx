import Link from 'next/link';
import { checkBridgeHealth, getBridgeUrl, getGraphQLEndpoint, getRevalidateSeconds } from '@/lib/graphql/client';
import { checkGraphQLHealth } from '@/lib/services/content';
import { starterConfig } from '../../starter.config';

export const revalidate = 60;

export default async function StarterHomePage() {
  const [health, bridgeHealth] = await Promise.all([checkGraphQLHealth(), checkBridgeHealth()]);
  const bridgeUrl = getBridgeUrl();

  return (
    <>
      <section className="hero container">
        <h1>Ship decoupled WordPress in hours</h1>
        <p>{starterConfig.description}</p>
        <div className="feature-list">
          {starterConfig.features.map((feature) => (
            <span key={feature} className="chip">{feature}</span>
          ))}
        </div>
      </section>

      <section className="container grid-3">
        <div className="card">
          <h3>GraphQL Status</h3>
          <span className={`status ${health.ok ? 'status--ok' : 'status--warn'}`}>
            {health.ok ? '● Connected' : '○ Offline'}
          </span>
          <p style={{ marginTop: '0.75rem' }}>
            {health.ok ? `CMS: ${health.message}` : health.message}
          </p>
          <pre className="code">{getGraphQLEndpoint()}</pre>
        </div>

        <div className="card">
          <h3>Go Bridge</h3>
          <span className={`status ${bridgeHealth.ok ? 'status--ok' : 'status--warn'}`}>
            {bridgeHealth.ok ? '● Online' : '○ Offline'}
          </span>
          <p style={{ marginTop: '0.75rem' }}>{bridgeHealth.message}</p>
          <pre className="code">{bridgeUrl ?? 'Set BRIDGE_URL to enable'}</pre>
        </div>

        <div className="card">
          <h3>Quick Start</h3>
          <p>Clone, configure env, run Docker Compose — done.</p>
          <pre className="code">{`cp .env.example .env\ndocker compose up --build`}</pre>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: '3rem' }}>
        <h2>Example Routes</h2>
        <div className="feature-list">
          <Link href="/posts" className="chip">/posts</Link>
          <Link href="/search" className="chip">/search</Link>
          <span className="chip">/author/[slug]</span>
          <span className="chip">/category/[slug]</span>
          <span className="chip">/api/revalidate</span>
        </div>
      </section>
    </>
  );
}
