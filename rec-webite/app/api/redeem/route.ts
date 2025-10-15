import { type NextRequest, NextResponse } from "next/server"

interface RedeemRequest {
  email: string
  accountId: string
  transactionHash: string
  notes: string
  turnstileToken: string
}

interface BrevoEmailRequest {
  sender: {
    name: string
    email: string
  }
  to: Array<{
    email: string
    name?: string
  }>
  cc?: Array<{
    email: string
    name?: string
  }>
  subject: string
  htmlContent: string
}

async function verifyTurnstile(token: string, remoteip?: string): Promise<boolean> {
  try {
    console.log("🔐 Verifying Turnstile token...")

    const formData = new FormData()
    formData.append("secret", process.env.CLOUDFLARE_SECRET_KEY || "")
    formData.append("response", token)
    if (remoteip) {
      formData.append("remoteip", remoteip)
    }

    const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    })

    const outcome = await result.json()
    console.log("🔐 Turnstile verification result:", outcome)

    return outcome.success === true
  } catch (error) {
    console.error("🔐 ❌ Turnstile verification error:", error)
    return false
  }
}

async function sendEmailViaBrevo(emailData: BrevoEmailRequest): Promise<any> {
  const apiKey = process.env.BREVO_API_KEY || ""

  console.log("📧 Sending email via Brevo REST API...")
  console.log("📧 Email data:", JSON.stringify(emailData, null, 2))

  try {
    if (!apiKey) {
      throw new Error("Missing BREVO_API_KEY environment variable")
    }
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(emailData),
    })

    console.log("📧 Brevo API response status:", response.status)
    console.log("📧 Brevo API response headers:", Object.fromEntries(response.headers.entries()))

    const responseData = await response.json()
    console.log("📧 Brevo API response data:", responseData)

    if (!response.ok) {
      throw new Error(`Brevo API error: ${response.status} - ${JSON.stringify(responseData)}`)
    }

    return {
      success: true,
      messageId: responseData.messageId,
      data: responseData,
    }
  } catch (error) {
    console.error("📧 ❌ Failed to send email via Brevo:", error)
    throw error
  }
}

async function sendEmail(formData: RedeemRequest, requestId: string) {
  console.log("📧 Starting email sending process...")

  try {
    // Send confirmation email to user
    console.log("📧 Sending confirmation email to user...")
    const userEmailData: BrevoEmailRequest = {
      sender: {
        name: "BlockEdge TVER Token",
        email: "noreply@blockedge.earth",
      },
      to: [
        {
          email: formData.email,
          name: "TVER Token User",
        },
      ],
      subject: `TVER Token Redemption Request Confirmed - ${requestId}`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">TVER Token Redemption</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Request Confirmation</p>
          </div>
          
          <div style="padding: 30px; background: #f8fafc;">
            <h2 style="color: #1f2937; margin-bottom: 20px;">Thank you for your redemption request!</h2>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #10b981;">
              <h3 style="color: #10b981; margin-top: 0;">Request Details</h3>
              <p><strong>Request ID:</strong> ${requestId}</p>
              <p><strong>Email:</strong> ${formData.email}</p>
              <p><strong>Account ID:</strong> ${formData.accountId}</p>
              <p><strong>Transaction Hash:</strong> ${formData.transactionHash}</p>
              <p><strong>Status:</strong> <span style="background: #dcfce7; color: #166534; padding: 4px 8px; border-radius: 4px;">Pending Review</span></p>
            </div>
            
            <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
              <h4 style="color: #92400e; margin-top: 0;">What happens next?</h4>
              <ol style="color: #92400e; margin: 0; padding-left: 20px;">
                <li>Our team will verify your transaction within 1-2 hours</li>
                <li>Blockchain confirmation will be completed within 2-4 hours</li>
                <li>TGO account transfer will be processed within 1-2 business days</li>
                <li>You'll receive a final confirmation email once complete</li>
              </ol>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280;">
              <p>Questions? Contact us at <a href="mailto:info@blockedge.earth" style="color: #10b981;">info@blockedge.earth</a></p>
              <p style="font-size: 14px;">© 2024 BlockEdge. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    }

    const userEmailResult = await sendEmailViaBrevo(userEmailData)
    console.log("📧 ✅ User confirmation email sent successfully:", userEmailResult)

    // Send notification email to admin with CC to user
    console.log("📧 Sending notification email to admin...")
    const adminEmailData: BrevoEmailRequest = {
      sender: {
        name: "TVER Token System",
        email: "system@blockedge.earth",
      },
      to: [
        {
          email: "info@blockedge.earth",
          name: "BlockEdge Admin",
        },
      ],
      cc: [
        {
          email: formData.email,
          name: "TVER Token User",
        },
      ],
      subject: `🔔 New TVER Token Redemption Request - ${requestId}`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🔔 New Redemption Request</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Requires Admin Review</p>
          </div>
          
          <div style="padding: 30px; background: #f8fafc;">
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #dc2626;">
              <h3 style="color: #dc2626; margin-top: 0;">Request Information</h3>
              <p><strong>Request ID:</strong> ${requestId}</p>
              <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
              <p><strong>Email:</strong> ${formData.email}</p>
              <p><strong>Account ID:</strong> ${formData.accountId}</p>
              <p><strong>Transaction Hash:</strong> <code style="background: #f3f4f6; padding: 2px 4px; border-radius: 4px; font-size: 12px;">${formData.transactionHash}</code></p>
              ${formData.notes ? `<p><strong>Notes:</strong> ${formData.notes}</p>` : ""}
            </div>
            
            <div style="background: #fef2f2; padding: 15px; border-radius: 8px; border-left: 4px solid #dc2626;">
              <h4 style="color: #991b1b; margin-top: 0;">⚠️ Action Required</h4>
              <ul style="color: #991b1b; margin: 0; padding-left: 20px;">
                <li>Verify the transaction hash on Optimism network</li>
                <li>Confirm minimum 100 TVER tokens were sent</li>
                <li>Check TGO account ID validity</li>
                <li>Process the redemption request</li>
                <li>Send final confirmation to user</li>
              </ul>
            </div>
            
            <div style="margin-top: 20px; text-align: center;">
              <a href="https://optimistic.etherscan.io/tx/${formData.transactionHash}" 
                 style="display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                View Transaction on Explorer
              </a>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 14px;">
              <p>This is an automated notification from the TVER Token redemption system.</p>
            </div>
          </div>
        </div>
      `,
    }

    const adminEmailResult = await sendEmailViaBrevo(adminEmailData)
    console.log("📧 ✅ Admin notification email sent successfully:", adminEmailResult)

    return {
      success: true,
      userEmail: userEmailResult,
      adminEmail: adminEmailResult,
    }
  } catch (error) {
    console.error("📧 ❌ Email sending failed:", error)
    throw error
  }
}

export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/redeem - Starting request processing...")

  try {
    const body = await request.json()
    console.log("📝 Request body received:", body)

    const { email, accountId, transactionHash, notes, turnstileToken }: RedeemRequest = body

    // Validate required fields
    if (!email || !accountId || !transactionHash || !turnstileToken) {
      console.log("❌ Missing required fields")
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
          details: "Email, Account ID, Transaction Hash, and security verification are required",
        },
        { status: 400 },
      )
    }

    // Verify Turnstile token
    const clientIP = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || undefined
    const isTurnstileValid = await verifyTurnstile(turnstileToken, clientIP)

    if (!isTurnstileValid) {
      console.log("❌ Turnstile verification failed")
      return NextResponse.json(
        {
          success: false,
          message: "Security verification failed",
          details: "Please complete the security verification and try again",
        },
        { status: 400 },
      )
    }

    console.log("✅ Turnstile verification passed")

    // Generate request ID
    const requestId = `TVER-${Date.now()}`
    console.log("🆔 Generated request ID:", requestId)

    // Validate transaction hash format
    if (!transactionHash.match(/^0x[a-fA-F0-9]{64}$/)) {
      console.log("❌ Invalid transaction hash format")
      return NextResponse.json(
        {
          success: false,
          message: "Invalid transaction hash format",
          details: "Transaction hash must be a valid Ethereum transaction hash (0x...)",
        },
        { status: 400 },
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      console.log("❌ Invalid email format")
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email format",
          details: "Please provide a valid email address",
        },
        { status: 400 },
      )
    }

    console.log("✅ All validations passed")

    // Send emails
    console.log("📧 Starting email sending process...")
    const emailResults = await sendEmail(body, requestId)
    console.log("📧 ✅ All emails sent successfully:", emailResults)

    // Calculate estimated completion date (3 business days from now)
    const estimatedCompletion = new Date()
    estimatedCompletion.setDate(estimatedCompletion.getDate() + 3)

    const response = {
      success: true,
      message: "Redemption request submitted successfully",
      requestId,
      status: "Pending Review",
      estimatedCompletion: estimatedCompletion.toISOString(),
      nextSteps: [
        "Transaction verification will be completed within 1-2 hours",
        "Blockchain confirmation will be processed within 2-4 hours",
        "TGO account transfer will be initiated within 1-2 business days",
        "Final confirmation email will be sent upon completion",
      ],
      emailResults,
      emailStatus: "sent",
    }

    console.log("✅ Request processed successfully:", response)
    return NextResponse.json(response)
  } catch (error) {
    console.error("❌ Error processing redemption request:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error occurred while processing your request",
        error: error instanceof Error ? error.message : "Unknown error",
        details: "Please try again later or contact support if the problem persists",
      },
      { status: 500 },
    )
  }
}
