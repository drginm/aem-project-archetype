# AEM Project Archetype, with React

Adobe's [aem-project-archetype](https://github.com/adobe/aem-project-archetype) removed its React front end in version 58.
This fork is version 58 with `frontendModule=react` put back and upgraded: React 19, webpack 5, Java 21, and four example
components, including a container authors can drop components into.

It generates one project that builds for the **AEM as a Cloud Service SDK** and **AEM 6.5 LTS**.

> Adobe has deprecated the SPA Editor. Use this to maintain an existing SPA Editor site, or to learn how one works.
> Don't start a new site with it. This is a community fork: Adobe doesn't support it.

## Use it

You need Git, Maven 3 and **Java 21**. Check with `mvn -version`: an older or newer Java can fail.

**1. Install the archetype on your machine** (once; it isn't on Maven Central):

```bash
git clone --depth 1 --branch react-58.1.0 https://github.com/drginm/aem-project-archetype.git aem-react-archetype
cd aem-react-archetype
mvn clean install -DskipTests -Darchetype.test.skip=true
cd ..
```

**2. Generate your project.** Change the four names to yours:

```bash
mvn -B org.apache.maven.plugins:maven-archetype-plugin:3.3.1:generate \
  -DarchetypeCatalog=local \
  -DarchetypeGroupId=io.github.drginm \
  -DarchetypeArtifactId=aem-react-project-archetype \
  -DarchetypeVersion=58.1.0 \
  -DappTitle="My Site" -DappId=mysite -DartifactId=mysite -DgroupId=com.mysite \
  -DfrontendModule=react -DaemVersion=cloud -DincludeExamples=y
```

**3. Deploy it** to a local AEM author on port 4502:

```bash
cd mysite
mvn clean install -PautoInstallSinglePackage                    # Cloud SDK
mvn clean install -PautoInstallSinglePackage -Daem.target=lts   # AEM 6.5 LTS
```

## More

- **[FORK.md](../FORK.md)**: what the project includes, its limits, how the fork is built, and how it takes a new Adobe release.
- **[README.md](../README.md)**: Adobe's original documentation. Its commands generate Adobe's archetype, not this one.
- **Versions:** tags named `react-<version>`. A published tag never changes.
