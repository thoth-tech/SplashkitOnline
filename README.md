
<img src="SplashKitOnlineIDETitle.png" alt="SplashKit Online IDE"/>

[![GitHub contributors](https://img.shields.io/github/contributors/thoth-tech/SplashkitOnline?label=Contributors&color=F5A623)](https://github.com/thoth-tech/SplashkitOnline/graphs/contributors)
[![GitHub issues](https://img.shields.io/github/issues/thoth-tech/SplashkitOnline?label=Issues&color=F5A623)](https://github.com/thoth-tech/SplashkitOnline/issues)
[![GitHub pull requests](https://img.shields.io/github/issues-pr/thoth-tech/SplashkitOnline?label=Pull%20Requests&color=F5A623)](https://github.com/thoth-tech/SplashkitOnline/pulls)
[![Website](https://img.shields.io/website?down_color=red&down_message=Offline&label=Website&up_color=green&up_message=Online&url=https%3A%2F%2Fthoth-tech.github.io%2FSplashkitOnline%2F)](https://thoth-tech.github.io/SplashkitOnline/)
[![Forks](https://img.shields.io/github/forks/thoth-tech/SplashkitOnline?label=Forks&color=F5A623)](https://github.com/thoth-tech/SplashkitOnline/network/members)
[![Stars](https://img.shields.io/github/stars/thoth-tech/SplashkitOnline?label=Stars&color=F5A623)](https://github.com/thoth-tech/SplashkitOnline/stargazers)

# SplashKit Online

SplashKit Online is a browser-based development environment for beginner programmers!
With it you can immediately get started programming in JavaScript and/or C++ using the [SplashKit](https://splashkit.io) library, which is an easy to use library for handling input, graphics, and sound - everything you need to make a game!

[![prototype-image](SplashKitOnlineIDEPrototypeImage.png)](https://thoth-tech.github.io/SplashkitOnline/)

# <p align="center">[Try Online!](https://thoth-tech.github.io/SplashkitOnline/)</p>

## Table Of Contents

- [Table Of Contents](#table-of-contents)
- [Installation](#installation)
  - [Setting up the IDE](#setting-up-the-ide)
- [Project Goals and Structure](#project-goals-and-structure)
- [Technology/Design Overview](#technologydesign-overview)
  - [IDE](#ide)
  - [Code Execution](#code-execution)
    - [JavaScript "Backend"](#javascript-backend)
    - [C++ "Backend"](#c-backend)
- ["Backend" Development](#backend-development)
  - [SplashKit Wasm Library Manual Compilation (JavaScript backend)](#splashkit-compiler-library-manual-compilation-c-backend)
  - [SplashKit Compiler Library Manual Compilation (C++ backend)](#splashkit-compiler-library-manual-compilation-c-backend)
- [License](#license)


## Installation

SplashKit Online can be run locally using Node.js. The repository includes setup scripts that download the required pre-built runtime and compiler dependencies.

### Prerequisites

Before starting, ensure you have:

- Git installed.
- Node.js and npm installed.
- An internet connection to download the required dependencies.

### 1. Clone the repository

Clone the repository, including its submodules:

```bash
git clone --recursive https://github.com/thoth-tech/SplashkitOnline.git
cd SplashkitOnline
```

### 2. Install dependencies

Install the project's Node.js dependencies:

```bash
npm install
```

### 3. Start the development server

Run:

```bash
npm run server
```

The server uses `setup.js` to download the required pre-built dependencies before starting the IDE.

### 4. Open SplashKit Online

Once the server starts, open the following address in your browser:

http://localhost:8000

You should now be able to access the local SplashKit Online IDE.

### Windows users

If PowerShell prevents npm scripts from running because of its execution policy, use the Windows command wrapper:

```powershell
npm.cmd install
npm.cmd run server
```

### Troubleshooting

- **Dependencies fail to download:** Check your internet connection and try starting the server again.
- **IDE does not load:** Confirm that the server is running and visit `http://localhost:8000`.
- **Port 8000 is unavailable:** Check whether another application is already using port 8000.
- **npm is not recognised:** Install Node.js and ensure npm is available in your system PATH.
- **Submodule files are missing:** Clone the repository using `--recursive` or initialise the submodules using `git submodule update --init --recursive`.

### Alternative dependency setup

The repository also includes a Python setup script:

```bash
python setup.py
```

On Windows, you can use:

```powershell
py setup.py
```

This script downloads the pre-built runtime and compiler dependencies manually.


**Note:** The downloaded binaries are WebAssembly (Wasm) binaries, not native executables such as `.exe` files. They execute within the browser's WebAssembly environment.



## Project Goals and Structure

The goal of the SplashKit Online IDE is to provide a beginner friendly programming environment targeted towards using the SplashKit library. It has REPL like functionality to allow rapid feedback, with emphasis on game related functionality like interactivity, graphics rendering and audio playback. To support this, code execution happens in the browser (hence compiling SplashKit to run in the browser), as does compilation does as well. We currently have support for compiling/running JavaScript _and_ C++ in the browser, with support for C# under development.

For clarity, while we refer to various language "backends" in later parts of this readme, this is not referring to a server backend as in web development. SplashKit Online is designed so that everything can be served statically.

## Technology/Design Overview

### IDE

The IDE is written as simply as possible, using straight HTML, CSS and JavaScript. The code editors use the CodeMirror library (version 5) to provide syntax highlighting and other editing features. It is currently ran by using node for some reason, however as demonstrated by the unofficial demo, any sort of static page server can do the trick (such as `python -m http.server`)

### Code Execution

#### JavaScript "Backend"

When the user's JavaScript is ran, it is executed securely inside an iFrame after some code transformations to make it run asynchronously and within a custom scope.

The SplashKit API has been exposed to the global scope of JavaScript, allowing the user to interface with it in much the same way they can in other languages, like C++ and Python. Calls to the SplashKit API are then executed by the SplashKit Wasm module as native code (or as native as it gets in a browser).

##### SplashKit Library

The SplashKit library handles all input, graphics, audio and file handling, and is invoked by the user's JavaScript. The library has been compiled into a WebAssembly (Wasm) module via Emscripten. This module is loaded into the page as soon as the IDE starts, and the functions in it exported as JavaScript functions.

#### C++ "Backend"

The user's code is compiled using a custom version of [_Clang_](https://clang.llvm.org/) compiled to WebAssembly - the code is compiled in-browser!

The final binary is of course WebAssembly as well, and is linked to a WebAssembly SplashKit library object file. This library file is a bit different to the one used in the JavaScript backend.

Finally this binary is executed securely in an asynchronous WebWorker. The WebWorker passes commands back to the main window, which then handles actually rendering graphics, playing audio, passing user input back, etc.

## "Backend" Development (DONT FOLLOW THESE STEPS THIS FEATURE IS BEING FIXED)

### SplashKit Wasm Library Manual Compilation (JavaScript backend)
First, install Emscripten version 3.1.48, which is required to successfully build the SplashKit core and compile it to Wasm for browser use. The easiest way to do this is via the `emsdk`. Installation instructions are here - [Getting Started](https://emscripten.org/docs/getting_started/downloads.html)

Once you've got Emscripten installed and activated, you can compile the SplashKit Wasm library! We've included SplashKit's source code as a submodule, along with the scripts to compile it as a Wasm library, directly in this repo.

Currently only cmake builds are supported, so navigate to the cmake project and build it using Emscripten's `emcmake` and `emmake` wrappers.

```bash
cd SplashkitOnline\SplashKitWasm\cmake
emcmake cmake -G "Unix Makefiles" .
emmake make
```

If all goes well, you should find the three files built and copied to inside `Browser_IDE/runtimes/javascript/bin/` and `Browser_IDE/splashkit/` - if so, you're done!

**Note:** Placing the project in a path with spaces can lead to errors during the build process.

### SplashKit Compiler Library Manual Compilation (C++ backend)

It is also possible to use C++ within SplashKit Online! This is still experimental, and as such is missing some features and can be a bit unstable. However, the majority of graphics, audio, and input functionality works, and you can use it to compile and test regular C++ programs too!

There are three main pieces to the compiler:

1. Clang
2. System root files (includes, standard library, etc)
3. SplashKit Library Object

If you want to compile some of this yourself, currently the repository supports building both the C++/JavaScript runtimes, and the Compiler System Root Files (partially). We don't support compiling Clang currently, though we'd like to find a way to include this in the repository as well.

To compile these:

1. Place [sysroot.zip](https://github.com/WhyPenguins/SplashkitOnline/tree/cxx_language_backend_binaries/SplashKitWasm/prebuilt/sysroot.zip) at `SplashKitWasm/prebuilt/` (don't unzip it!)
2. Run:

```bash
cd SplashkitOnline\SplashKitWasm\cmake
emcmake cmake -G "Unix Makefiles" -DENABLE_CPP_BACKEND=ON .
emmake make -j8
```

For more info, see the [this pull request](https://github.com/thoth-tech/SplashkitOnline/pull/65).

### SplashKit Compiler Library Manual Compilation (C# backend)
1. Firstly, install the [dotnet SDK](https://dotnet.microsoft.com/en-us/download). Please note at current SKO has **only been tested with SDK 9.0**
2. Once the dotnet SDK has been installed Run: 
```bash
cd CSharpWasm
chmod +x ./buildAndCopy.sh
./buildAndCopy.sh
```
3. Once this step is complete you should be able to use C# in SKO

If you are using **windows**, please execute the command above using git bash or another terminal emulator. 

## License

Most of the SplashKit Online IDE is licensed under the GNU General Public License v3.0

Some of it is unlicensed - this code will be either removed shortly (it is no longer used) or the original authors contacted and properly licensed.
