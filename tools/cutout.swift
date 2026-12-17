// Remove the background from a photo using the macOS Vision framework.
// Usage: swift tools/cutout.swift <input.png|jpg> <output.png>
// Requires macOS 14+ (uses VNGenerateForegroundInstanceMaskRequest).

import AppKit
import CoreImage
import Foundation
import Vision

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(("cutout: " + message + "\n").data(using: .utf8)!)
    exit(1)
}

let args = CommandLine.arguments
guard args.count == 3 else {
    fail("usage: swift tools/cutout.swift <input> <output.png>")
}

let inputURL = URL(fileURLWithPath: args[1])
let outputURL = URL(fileURLWithPath: args[2])

guard let image = NSImage(contentsOf: inputURL) else {
    fail("cannot read \(inputURL.path)")
}

var rect = NSRect(origin: .zero, size: image.size)
guard let cgImage = image.cgImage(forProposedRect: &rect, context: nil, hints: nil) else {
    fail("cannot decode \(inputURL.path)")
}

let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])

do {
    try handler.perform([request])
} catch {
    fail("vision request failed: \(error.localizedDescription)")
}

guard let observation = request.results?.first else {
    fail("no foreground subject found")
}

do {
    let pixelBuffer = try observation.generateMaskedImage(
        ofInstances: observation.allInstances,
        from: handler,
        croppedToInstancesExtent: false
    )

    let ciImage = CIImage(cvPixelBuffer: pixelBuffer)
    let context = CIContext()
    guard let outputCG = context.createCGImage(ciImage, from: ciImage.extent) else {
        fail("could not render masked image")
    }

    let rep = NSBitmapImageRep(cgImage: outputCG)
    guard let data = rep.representation(using: .png, properties: [:]) else {
        fail("could not encode PNG")
    }

    try data.write(to: outputURL)
    print("cutout: wrote \(outputURL.path) (\(outputCG.width)x\(outputCG.height))")
} catch {
    fail("masking failed: \(error.localizedDescription)")
}
