#!/usr/bin/env bash
# Generate a React project from this fork with the starter's parameters and diff it against the starter.
#   scripts/diff-starter.sh [starter-dir] [out-dir]
# Prints the files that differ. The goal: only intended differences (the starter's docs/scripts, newer archetype changes).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STARTER="${1:-$ROOT/../aem-react-spa-starter}"
OUT="${2:-${TMPDIR:-/tmp}/react-archetype-gen}"
VERSION=$(mvn -q -f "$ROOT/pom.xml" help:evaluate -Dexpression=project.version -DforceStdout)
SDK=$(grep -m1 -o '<aem.sdk.api>[^<]*' "$STARTER/pom.xml" | cut -d'>' -f2)
rm -rf "$OUT" && mkdir -p "$OUT"
(cd "$OUT" && mvn -B -q org.apache.maven.plugins:maven-archetype-plugin:3.3.1:generate \
  -DarchetypeCatalog=local -DarchetypeGroupId=io.github.drginm -DarchetypeArtifactId=aem-react-project-archetype \
  -DarchetypeVersion="$VERSION" -DappTitle='AEM React SPA' -DappId=aemreactspa -DartifactId=aem-react-spa \
  -DgroupId=com.example -Dpackage=com.example -DfrontendModule=react -DaemVersion=cloud -DincludeExamples=y \
  -DsdkVersion="$SDK" >/dev/null)
GEN="$OUT/aem-react-spa"
mkdir -p "$OUT/starter" && git -C "$STARTER" archive HEAD | tar -x -C "$OUT/starter"
diff -rq "$OUT/starter" "$GEN" | sed "s#$OUT/starter#starter#g; s#$GEN#generated#g" || true
echo "generated: $GEN"
