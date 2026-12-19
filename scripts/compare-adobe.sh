#!/usr/bin/env bash
# Non-React projects from this fork must be byte-identical to Adobe's archetype <upstream-version>.
#   scripts/compare-adobe.sh [work-dir] [upstream-version]    (install the fork first: mvn install -DskipTests -Darchetype.test.skip=true)
# Prints diff_lines=0 per setup when they match.
set -u
S="${1:-${TMPDIR:-/tmp}/react-archetype-parity}"
UPSTREAM="${2:-58}"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21}"
SDK=2026.10.29251.20261029T165345Z-261100
FORK="-DarchetypeCatalog=local -DarchetypeGroupId=io.github.drginm -DarchetypeArtifactId=aem-react-project-archetype -DarchetypeVersion=$(mvn -q -f "$(dirname "$0")/../pom.xml" help:evaluate -Dexpression=project.version -DforceStdout)"
ADOBE="-DarchetypeGroupId=com.adobe.aem -DarchetypeArtifactId=aem-project-archetype -DarchetypeVersion=$UPSTREAM"
gen() { # side name params...
  local side=$1 name=$2; shift 2
  local c; [ "$side" = fork ] && c=$FORK || c=$ADOBE
  rm -rf "$S/$side/$name"; mkdir -p "$S/$side/$name"
  (cd "$S/$side/$name" && mvn -B -q org.apache.maven.plugins:maven-archetype-plugin:3.3.1:generate $c \
     -DappTitle=Site -DappId=site -DartifactId=site -DgroupId=com.acme -Dpackage=com.acme "$@" >/dev/null 2>&1) || echo "generate failed: $side $name"
}
for args in "general|-DfrontendModule=general -DaemVersion=cloud -DincludeExamples=y -DsdkVersion=$SDK" \
            "none|-DfrontendModule=none -DaemVersion=cloud -DincludeExamples=n -DsdkVersion=$SDK" \
            "general65|-DfrontendModule=general -DaemVersion=6.5.21 -DincludeExamples=n" \
            "cifforms|-DfrontendModule=general -DaemVersion=cloud -DincludeCif=y -DincludeForms=y -DsdkVersion=$SDK"; do
  name=${args%%|*}; params=${args#*|}
  gen fork "$name" $params; gen adobe "$name" $params
  echo "$name: files=$(find "$S/fork/$name" -type f | wc -l | tr -d ' ') diff_lines=$(diff -r "$S/fork/$name" "$S/adobe/$name" | wc -l | tr -d ' ')"
done
