"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Copy, CheckCircle, AlertCircle, Loader2, Home, ExternalLink, Info } from "lucide-react"
import Link from "next/link"
import Script from "next/script"

interface FormData {
  email: string
  accountId: string
  transactionHash: string
  notes: string
}

interface ApiResponse {
  success: boolean
  message: string
  requestId?: string
  estimatedCompletion?: string
  status?: string
  nextSteps?: string[]
  emailResults?: any
  emailStatus?: string
  emailError?: string
  error?: string
  details?: string
}

declare global {
  interface Window {
    turnstile: {
      render: (element: string | HTMLElement, options: any) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

export default function RedeemPage() {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    accountId: "",
    transactionHash: "",
    notes: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState<ApiResponse | null>(null)
  const [copied, setCopied] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState<string>("")
  const [turnstileLoaded, setTurnstileLoaded] = useState(false)

  const vaultAddress = "0xb10c4EDf6Ee11F084fc24851883B0B237C96E6A8"
  const siteKey = "0x4AAAAAABk28vUVSLbnQoKm"

  useEffect(() => {
    // Initialize Turnstile when the script loads
    if (turnstileLoaded && window.turnstile) {
      window.turnstile.render("#turnstile-container", {
        sitekey: siteKey,
        callback: (token: string) => {
          setTurnstileToken(token)
        },
        "error-callback": () => {
          setTurnstileToken("")
        },
        "expired-callback": () => {
          setTurnstileToken("")
        },
      })
    }
  }, [turnstileLoaded, siteKey])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy text: ", err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!turnstileToken) {
      alert("Please complete the security verification")
      return
    }

    setIsSubmitting(true)
    setSubmitResult(null)

    try {
      const response = await fetch("/api/redeem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          turnstileToken,
        }),
      })

      const data = await response.json()
      setSubmitResult(data)

      if (data.success) {
        // Reset form on success
        setFormData({
          email: "",
          accountId: "",
          transactionHash: "",
          notes: "",
        })
        // Reset Turnstile
        if (window.turnstile) {
          window.turnstile.reset()
          setTurnstileToken("")
        }
      }
    } catch (error) {
      setSubmitResult({
        success: false,
        message: "Network error occurred. Please try again.",
        error: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitResult?.success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="outline" size="sm" className="bg-white/80 backdrop-blur-sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm" className="bg-white/80 backdrop-blur-sm">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
          </div>

          <div className="max-w-2xl mx-auto">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-2xl text-green-700">Request Submitted Successfully!</CardTitle>
                <CardDescription className="text-lg">
                  Your TVER token redemption request has been received and is being processed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-green-50/80 backdrop-blur-sm p-4 rounded-lg border border-green-200">
                  <h3 className="font-semibold text-green-800 mb-2">Request Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-green-700">Request ID:</span>
                      <code className="bg-green-100 px-2 py-1 rounded text-green-800">{submitResult.requestId}</code>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-700">Status:</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {submitResult.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-700">Expected Completion:</span>
                      <span className="text-green-800">
                        {submitResult.estimatedCompletion
                          ? new Date(submitResult.estimatedCompletion).toLocaleDateString()
                          : "Within 3 business days"}
                      </span>
                    </div>
                  </div>
                </div>

                {submitResult.nextSteps && (
                  <div className="bg-blue-50/80 backdrop-blur-sm p-4 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-800 mb-2">Next Steps</h3>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
                      {submitResult.nextSteps.map((step, index) => (
                        <li key={index}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="bg-yellow-50/80 backdrop-blur-sm p-4 rounded-lg border border-yellow-200">
                  <h3 className="font-semibold text-yellow-800 mb-2">Important Notes</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
                    <li>You will receive email confirmations at the provided email address</li>
                    <li>Processing typically takes 1-3 business days</li>
                    <li>Contact info@blockedge.earth if you have any questions</li>
                    <li>Keep your Request ID for reference</li>
                  </ul>
                </div>

                <div className="flex gap-4">
                  <Link href="/" className="flex-1">
                    <Button className="w-full">Return to Homepage</Button>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSubmitResult(null)
                    }}
                  >
                    Submit Another Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Cloudflare Turnstile Script */}
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" onLoad={() => setTurnstileLoaded(true)} />

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="outline" size="sm" className="bg-white/80 backdrop-blur-sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm" className="bg-white/80 backdrop-blur-sm">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">TVER Token Redemption</h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Transfer your TVER tokens from blockchain back to your TGO account for carbon credit redemption
              </p>
            </div>

            {/* Minimum Redemption Notice */}
            <div className="max-w-2xl mx-auto mb-8">
              <Alert className="border-blue-200 bg-blue-50/80 backdrop-blur-sm">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-700">
                  <strong>Minimum Redemption:</strong> You must redeem at least 100 tCO2e tokens per transaction. Please
                  ensure your transaction amount meets this requirement.
                </AlertDescription>
              </Alert>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Instructions Card */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-blue-700">How to Redeem TVER Tokens</CardTitle>
                  <CardDescription>Follow these steps to transfer your tokens back to TGO</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-sm font-semibold text-blue-600">1</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Transfer TVER Tokens</h3>
                        <p className="text-sm text-gray-600">
                          Send your tCO2e tokens (minimum 100 tCO2e) to the BlockEdge Vault address on the Optimism network
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-sm font-semibold text-blue-600">2</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Submit Request Form</h3>
                        <p className="text-sm text-gray-600">
                          Fill out the form with your email, TGO account ID, and transaction hash
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-sm font-semibold text-blue-600">3</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Wait for Processing</h3>
                        <p className="text-sm text-gray-600">
                          Our team will verify and process your request within 3 business days
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="bg-blue-50/80 backdrop-blur-sm p-4 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">BlockEdge Vault Address</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <code className="bg-blue-100 px-3 py-2 rounded text-sm font-mono text-blue-800 flex-1 break-all">
                        {vaultAddress}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(vaultAddress)}
                        className="flex-shrink-0"
                      >
                        {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-blue-700">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        Optimism Network
                      </Badge>
                      <a
                        href={`https://optimistic.etherscan.io/address/${vaultAddress}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                      >
                        View on Explorer
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="bg-orange-50/80 backdrop-blur-sm p-4 rounded-lg border border-orange-200">
                    <h3 className="font-semibold text-orange-800 mb-2">⚠️ Important Requirements</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-orange-700">
                      <li>
                        <strong>Minimum amount:</strong> 100 tCO2e tokens per redemption
                      </li>
                      <li>
                        <strong>Network:</strong> Must use Optimism network only
                      </li>
                      <li>
                        <strong>Token contract:</strong> Ensure you're sending the correct tCO2e token
                      </li>
                      <li>
                        <strong>Gas fees:</strong> Keep some ETH for transaction fees
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Request Form */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-green-700">Submit Redemption Request</CardTitle>
                  <CardDescription>Provide your transaction details for processing</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your.email@example.com"
                        required
                        className="bg-white/80 backdrop-blur-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="accountId">TGO Account ID *</Label>
                      <Input
                        id="accountId"
                        name="accountId"
                        value={formData.accountId}
                        onChange={handleInputChange}
                        placeholder="Your TGO account identifier"
                        required
                        className="bg-white/80 backdrop-blur-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="transactionHash">Transaction Hash *</Label>
                      <Input
                        id="transactionHash"
                        name="transactionHash"
                        value={formData.transactionHash}
                        onChange={handleInputChange}
                        placeholder="0x..."
                        required
                        className="bg-white/80 backdrop-blur-sm font-mono text-sm"
                      />
                      <p className="text-xs text-gray-500">
                        The transaction hash from your tCO2e token transfer to the vault address (minimum 100 tCO2e)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Additional Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        placeholder="Any additional information or special instructions..."
                        rows={3}
                        className="bg-white/80 backdrop-blur-sm"
                      />
                    </div>

                    {/* Turnstile CAPTCHA */}
                    <div className="space-y-2">
                      <Label>Security Verification *</Label>
                      <div id="turnstile-container" className="flex justify-center"></div>
                      <p className="text-xs text-gray-500">
                        Please complete the security verification to submit your request
                      </p>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting || !turnstileToken}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Submitting Request...
                        </>
                      ) : (
                        "Submit Redemption Request"
                      )}
                    </Button>
                  </form>

                  {/* Error Display */}
                  {submitResult && !submitResult.success && (
                    <Alert className="mt-4 border-red-200 bg-red-50/80 backdrop-blur-sm">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-700">
                        <strong>Error:</strong> {submitResult.message || submitResult.error}
                        {submitResult.details && (
                          <div className="mt-2 text-sm">
                            <strong>Details:</strong> {submitResult.details}
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Important Information */}
            <Card className="mt-8 bg-white/90 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl text-gray-800">Important Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Processing Timeline</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Request verification: 1-2 hours</li>
                      <li>• Blockchain confirmation: 2-4 hours</li>
                      <li>• TGO transfer: 1-2 business days</li>
                      <li>• Email notification: Immediate</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Support & Contact</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Email: info@blockedge.earth</li>
                      <li>• Response time: Within 24 hours</li>
                      <li>• Business hours: Mon-Fri 9AM-6PM GMT+7</li>
                      <li>• Emergency support available</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
