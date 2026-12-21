package com.readease.readease

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val CHANNEL = "com.readease.app/persistable_uri"
    private val PICK_DOC_REQUEST = 40921
    private var pendingPickResult: MethodChannel.Result? = null

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "pickPersistableDocument" -> {
                        if (pendingPickResult != null) {
                            result.error("BUSY", "Another file picker is already active.", null)
                            return@setMethodCallHandler
                        }
                        pendingPickResult = result
                        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "*/*"
                            putExtra(
                                Intent.EXTRA_MIME_TYPES,
                                arrayOf("application/pdf", "application/epub+zip", "application/octet-stream")
                            )
                            addFlags(
                                Intent.FLAG_GRANT_READ_URI_PERMISSION or
                                    Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION
                            )
                        }
                        startActivityForResult(intent, PICK_DOC_REQUEST)
                    }

                    "isUriReadable" -> {
                        val uriString = call.argument<String>("uri")
                        if (uriString.isNullOrBlank()) {
                            result.success(false)
                            return@setMethodCallHandler
                        }
                        try {
                            val uri = Uri.parse(uriString)
                            contentResolver.openInputStream(uri)?.use { stream ->
                                // Peek a single byte to verify permission & file existence
                                stream.read()
                            } != null
                            result.success(true)
                        } catch (_: Exception) {
                            result.success(false)
                        }
                    }

                    "readUriBytes" -> {
                        val uriString = call.argument<String>("uri")
                        if (uriString.isNullOrBlank()) {
                            result.error("INVALID_URI", "URI is empty.", null)
                            return@setMethodCallHandler
                        }
                        try {
                            val uri = Uri.parse(uriString)
                            val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() }
                            if (bytes == null) {
                                result.error("FILE_NOT_FOUND", "Unable to open input stream.", null)
                            } else {
                                result.success(bytes)
                            }
                        } catch (e: Exception) {
                            result.error("READ_ERROR", e.localizedMessage, null)
                        }
                    }

                    "releasePersistableUri" -> {
                        val uriString = call.argument<String>("uri")
                        try {
                            if (!uriString.isNullOrBlank()) {
                                val uri = Uri.parse(uriString)
                                contentResolver.releasePersistableUriPermission(
                                    uri,
                                    Intent.FLAG_GRANT_READ_URI_PERMISSION
                                )
                            }
                            result.success(true)
                        } catch (_: Exception) {
                            result.success(false)
                        }
                    }

                    else -> result.notImplemented()
                }
            }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != PICK_DOC_REQUEST) return

        val callback = pendingPickResult
        pendingPickResult = null
        if (callback == null) return

        if (resultCode != Activity.RESULT_OK || data?.data == null) {
            callback.success(null)
            return
        }

        val uri: Uri = data.data!!
        val flags = data.flags and Intent.FLAG_GRANT_READ_URI_PERMISSION
        try {
            contentResolver.takePersistableUriPermission(
                uri,
                if (flags != 0) flags else Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        } catch (_: SecurityException) {
            // Some providers do not support persistable permissions; still return URI
        }

        var displayName = "document"
        var sizeBytes = 0L
        contentResolver.query(uri, null, null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) {
                val nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                val sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE)
                if (nameIndex >= 0) displayName = cursor.getString(nameIndex) ?: displayName
                if (sizeIndex >= 0) sizeBytes = cursor.getLong(sizeIndex)
            }
        }

        callback.success(
            mapOf(
                "uri" to uri.toString(),
                "name" to displayName,
                "size" to sizeBytes,
                "mimeType" to (contentResolver.getType(uri) ?: "")
            )
        )
    }
}
