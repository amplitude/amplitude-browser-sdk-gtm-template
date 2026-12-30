# Amplitude Analytics Browser SDK Template

Repository for the Amplitude Analytics Browser SDK google tag manager template. This is where the template is published to the GTM Gallery

## Getting Started

Use Node.js 20.19 or later on the 20.x line, 22.13 or later on the 22.x line, or Node.js 24 and later.

To build the template run install and build

```
pnpm install --frozen-lockfile
pnpm build
```

## Release metadata

After the template change merges, create a branch from the commit on `main` you want to release. Run the following command with your own release notes.

```sh
pnpm update:metadata "Bump Browser SDK to 2.54.0"
```

The command adds the current commit SHA and notes to `metadata.yaml` and lints the result. Review the change, commit it, push your branch, and open the PR yourself.

Build checks the YAML, the latest version's commit on `main`, and its release notes. When the PR merges with a new version SHA, GitHub Actions publishes the notes from `metadata.yaml` and attaches `template.tpl` from that commit. Editing notes alone skips publication.

## Local Dev Testing

To locally, run the dev server and visit the home page. The Amplitude SDK will be on that page and you can test it manually from Chrome devtools.

```
pnpm dev
```

"libs/sandboxed-js.js" is the code that will be used in the template.

Local dev testing is good for testing sandboxed js locally, but the "template.tpl" should always be tested via "Live Preview Testing" before being published.

## Live preview testing

To test the "template.tpl"

* log into tagmanager.google.com
* open your container (make a new personal container if you don't have one already)
* navigate to "Templates"
* create a new template (or edit existing one)
* open the options (three dots) and select "Import"
* import ./template.tpl
* save the template
* navigate to "Tags"
* click "New" to create a new tag (or use pre-existing one that uses the above template)
* click "Preview"
* open a test page and test your changes

## Making changes to "fields" or "info"

If you wish to make changes to the fields (`___TEMPLATE_PARAMETERS___` in template.tpl) or info (`___INFO___` in template.tpl) it's better to make those changes in the tagmanager dashboard then it is to make those changes in "libs/template-parameters.json" or "libs/template-info.json"

Instructions
* make sure you don't have any uncommitted changes in "libs/"
* run `pnpm build` to make sure "template.tpl" is the latest
* log into tagmanager.google.com
* open your container (make a new personal container if you don't have one already)
* navigate to "Templates"
* create a new template (or edit existing one)
* open the options (three dots) and select "Import"
* import ./template.tpl
* make any desired changes to "Info" or "Fields"
* open the options (three dots) and select "Export"
* download the contents of the ".tpl" file to your local machine
* take the contents of this exported ".tpl" file and add them to "template.tpl"
* run `pnpm sync`, this will take your changes in "template.tpl" and add them to "libs/"
* run `pnpm build` again
* test your new changes locally (`pnpm test`, `pnpm dev`)