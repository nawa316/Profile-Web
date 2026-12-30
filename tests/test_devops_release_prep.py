import os
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_text(rel_path: str) -> str:
    with open(os.path.join(ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()


class TestDevOpsReleasePrep(unittest.TestCase):
    def test_health_endpoint_exists_and_is_dynamic(self):
        content = read_text("src/app/api/health/route.ts")
        self.assertIn('export const dynamic = "force-dynamic"', content)
        self.assertIn("export async function GET()", content)
        self.assertIn('status: "ok"', content)

    def test_dockerfile_reproducible_build_and_healthcheck(self):
        content = read_text("Dockerfile")
        self.assertNotIn("--only=production", content)
        self.assertIn("NEXT_TELEMETRY_DISABLED=1", content)
        self.assertIn("USER nextjs", content)
        self.assertIn("HEALTHCHECK", content)
        self.assertIn("/api/health", content)

    def test_docker_compose_healthchecks_and_env_parameterization(self):
        content = read_text("docker-compose.yml")
        self.assertIn("pg_isready", content)
        self.assertIn("condition: service_healthy", content)
        self.assertIn("/api/health", content)
        self.assertIn("${POSTGRES_PASSWORD:-postgres}", content)

    def test_cicd_pipeline_has_verify_security_staging_and_gate2(self):
        content = read_text(".github/workflows/ci-cd.yml")
        self.assertIn("npm run lint", content)
        self.assertIn("npm run build", content)
        self.assertIn("python3 -m unittest discover -s tests -v", content)
        self.assertIn("npm audit", content)
        self.assertIn("trivy-action", content)
        self.assertIn("environment: staging", content)
        self.assertIn("environment: production", content)
        self.assertIn("rollback", content.lower())

    def test_release_runbook_exists(self):
        content = read_text("docs/devops/RELEASE_RUNBOOK.md")
        self.assertIn("Human Approval Gate #2", content)
        self.assertIn("/api/health", content)
        self.assertIn("Rollback Procedure", content)


if __name__ == "__main__":
    unittest.main()
