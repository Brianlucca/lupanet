package expo.modules.wifi

import android.net.Network
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.IDN
import java.net.InetAddress
import java.net.SocketTimeoutException
import kotlin.random.Random

private const val DNS_PORT = 53
private const val HEADER_BYTES = 12

class DnsClient(private val network: Network?) {
  fun query(server: String, domain: String, timeoutMs: Int): Map<String, Any?> = try {
    result(server, exchange(server, domain, timeoutMs), null)
  } catch (e: SocketTimeoutException) {
    result(server, null, "timeout")
  } catch (e: IOException) {
    result(server, null, e.message ?: "network error")
  } catch (e: IllegalArgumentException) {
    result(server, null, "invalid domain")
  }

  private fun result(server: String, ms: Double?, error: String?): Map<String, Any?> =
    mapOf("server" to server, "ms" to ms, "error" to error)

  private fun exchange(server: String, domain: String, timeoutMs: Int): Double {
    val id = Random.nextInt(0x10000)
    val request = buildQuery(id, domain)
    DatagramSocket().use { socket ->
      network?.bindSocket(socket)
      socket.connect(InetAddress.getByName(server), DNS_PORT)
      val response = DatagramPacket(ByteArray(512), 512)
      val start = System.nanoTime()
      socket.send(DatagramPacket(request, request.size))
      do {
        val remaining = timeoutMs - elapsedMs(start).toInt()
        if (remaining <= 0) throw SocketTimeoutException()
        socket.soTimeout = remaining
        response.length = response.data.size
        socket.receive(response)
      } while (!answers(response, id))
      val time = elapsedMs(start)
      val code = response.data[3].toInt() and 0x0F
      if (code != 0) throw IOException("rcode $code")
      return time
    }
  }

  private fun answers(response: DatagramPacket, id: Int): Boolean {
    if (response.length < HEADER_BYTES) return false
    val data = response.data
    val responseId = ((data[0].toInt() and 0xFF) shl 8) or (data[1].toInt() and 0xFF)
    return responseId == id && (data[2].toInt() and 0x80) != 0
  }

  private fun buildQuery(id: Int, domain: String): ByteArray {
    val labels = IDN.toASCII(domain.trim().trimEnd('.')).split('.')
    require(labels.all { it.length in 1..63 } && labels.sumOf { it.length + 1 } <= 254)
    val out = ByteArrayOutputStream()
    out.writeShort(id)
    listOf(0x0100, 1, 0, 0, 0).forEach { out.writeShort(it) }
    labels.forEach { label ->
      out.write(label.length)
      out.write(label.toByteArray(Charsets.US_ASCII))
    }
    out.write(0)
    out.writeShort(1)
    out.writeShort(1)
    return out.toByteArray()
  }

  private fun ByteArrayOutputStream.writeShort(value: Int) {
    write(value ushr 8)
    write(value and 0xFF)
  }
}
