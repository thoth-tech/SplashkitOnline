/*
    NOTE: MAINTAIN PARITY WITH /Browser_IDE/setup.py
*/

const fs = require('fs');
const extract = require('extract-zip');
const path = require('path');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

class RequiredFile {
    constructor(repoPath, src, dst, onDownload = async () => {}){
        this.repoPath = repoPath;
        this.src = src;
        this.dst = dst;
        this.onDownload = onDownload;
    }

async download(){
    console.log("Downloading " + this.src + "...");

    const dstFilePath = path.join(this.dst, path.basename(this.src));
    const tempFilePath = dstFilePath + ".part";
    const url = this.repoPath + this.src;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `Download failed: HTTP ${response.status} ${response.statusText}`
            );
        }

        if (!response.body) {
            throw new Error("Download response contains no body");
        }

        await pipeline(
            Readable.fromWeb(response.body),
            fs.createWriteStream(tempFilePath)
        );

        await fs.promises.rename(tempFilePath, dstFilePath);

        await this.onDownload();

    } catch (error) {
        await fs.promises.rm(tempFilePath, { force: true });

        console.error(`Failed to download ${this.src}:`, error.message);
        throw error;
    }
}
}

const thothTechRepoPath = "https://github.com/thoth-tech/SplashkitOnline/raw/"
const WhyPenguinsRepoPath = "https://github.com/WhyPenguins/SplashkitOnline/raw/"

const jsRuntimeDir = "runtimes/javascript/bin"
const cxxCompilerDir = "compilers/cxx/bin"
const cxxRuntimeDir = "runtimes/cxx/bin"

const requiredFiles = [
    // Language-agnostic files
    new RequiredFile(thothTechRepoPath, "binaries/Browser_IDE/splashkit/splashkit_autocomplete.json", "splashkit"),
    
    // JS files
    new RequiredFile(thothTechRepoPath, "binaries/Browser_IDE/splashkit/SplashKitBackendWASM.js", jsRuntimeDir),
    new RequiredFile(thothTechRepoPath, "binaries/Browser_IDE/splashkit/SplashKitBackendWASM.wasm", jsRuntimeDir),

    // C++ files
    new RequiredFile(WhyPenguinsRepoPath, "cxx-audio-support-binaries/Browser_IDE/compilers/cxx/bin/compiler.zip", cxxCompilerDir, async () => {
        // Unpack and delete compiler.zip
        console.log("Extracting " + cxxCompilerDir + "/compiler.zip" + "...");
        await extract(cxxCompilerDir + "/compiler.zip", {dir: path.resolve(cxxCompilerDir)});
        fs.unlinkSync(cxxCompilerDir + "/compiler.zip");
        console.log("Extracted " + cxxCompilerDir + "/compiler.zip");
    }),
    new RequiredFile(WhyPenguinsRepoPath, "cxx-audio-support-binaries/Browser_IDE/compilers/cxx/bin/wasi-sysroot.zip", cxxCompilerDir),
    new RequiredFile(WhyPenguinsRepoPath, "cxx-audio-support-binaries/Browser_IDE/runtimes/cxx/bin/SplashKitBackendWASMCPP.js", cxxRuntimeDir),
    new RequiredFile(WhyPenguinsRepoPath, "cxx-audio-support-binaries/Browser_IDE/runtimes/cxx/bin/SplashKitBackendWASMCPP.worker.js", cxxRuntimeDir)
];

exports.run = async function(){

    let alreadyExists = requiredFiles.filter((reqFile) => {
        return fs.existsSync(reqFile.dst + "/" + path.basename(reqFile.src));
    });

    if(alreadyExists.length > 0){
        return;
    }

    console.log("Setting up SplashKit Online pre-built dependencies...");

    await Promise.all(requiredFiles.map((reqFile) => {
        return (async () => {
            await reqFile.download();
        })();
    }));

    console.log("SplashKit Online setup complete!");
}