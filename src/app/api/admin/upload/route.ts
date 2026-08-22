import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { requireSuperAdmin } from "@/lib/api/admin-auth";
import { adminBucket } from "@/lib/firebase/admin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await requireSuperAdmin(request);

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folder = String(formData.get("folder") || "uploads").trim();

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No file provided for upload." },
        { status: 400 },
      );
    }

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const destination = `${folder}/${fileName}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileRef = adminBucket.file(destination);

    const downloadToken = crypto.randomUUID();

    await fileRef.save(buffer, {
      metadata: {
        contentType: file.type || "application/octet-stream",
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
      resumable: false,
    });

    // Make public so it can be viewed by all mobile users
    try {
      await fileRef.makePublic();
    } catch {
      // Ignored if bucket policy handles ACLs automatically
    }

    const bucketName = adminBucket.name;
    const encodedPath = encodeURIComponent(destination);

    // Standard Firebase Storage URL format with download token
    const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodedPath}?alt=media&token=${downloadToken}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
    });
  } catch (error) {
    console.error("Server-side upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Unable to upload file.",
      },
      { status: 500 },
    );
  }
}
