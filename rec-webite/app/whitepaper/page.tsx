import { Download, FileText, Globe, Leaf } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function WhitepaperPage() {
  const sections = [
    { title: "Introduction", page: "1-3", description: "TVER program overview and market challenges" },
    { title: "Objectives of Tokenization", page: "4-6", description: "Goals and benefits of TVER tokenization" },
    { title: "TVER Token Design", page: "7-9", description: "Token specifications and metadata structure" },
    { title: "Tokenization Lifecycle", page: "10-12", description: "Complete token lifecycle process" },
    { title: "Blockchain Infrastructure", page: "13-15", description: "Technical architecture and network details" },
    { title: "Tokenomics & Use Cases", page: "16-18", description: "Token economics and application scenarios" },
    { title: "Roadmap", page: "19-20", description: "Development timeline and milestones" },
    { title: "Terms & Conditions", page: "21-24", description: "Legal framework and compliance" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Link href="/" className="flex items-center space-x-2">
                <Leaf className="h-8 w-8 text-green-600" />
                <span className="text-xl font-bold text-gray-900">TVER TOKEN</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button asChild>
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <FileText className="h-16 w-16 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">TVER Tokenization White Paper</h1>
          <p className="text-xl text-gray-600 mb-6">Tokenization of TVER Carbon Credits - Ensuring Transparency, Traceability, and Trust in Thailand's Climate Market</p>
          <div className="flex items-center justify-center space-x-4 mb-8">
            <Badge variant="secondary" className="text-sm">
              <Globe className="h-4 w-4 mr-1" />
              24 Pages
            </Badge>
            <Badge variant="secondary" className="text-sm">
              Version 1.0
            </Badge>
            <Badge variant="secondary" className="text-sm">
              Updated 2025
            </Badge>
          </div>
          <Button size="lg" asChild>
            <a
              href="https://asset.blockedge.co/T-Ver-Whitepaper.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Download className="mr-2 h-4 w-4" />
              Download White Paper
            </a>
          </Button>
        </div>

        {/* Document Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>About Document</CardTitle>
            <CardDescription>
              This White Paper presents comprehensive details about the TVER Tokenization project
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-gray max-w-none">
              <p>
                The TVER Tokenization White Paper presents the concept of using Blockchain technology to tokenize
                Thailand Voluntary Emission Reduction (TVER) carbon credits, ensuring transparency, traceability, and trust.
              </p>
              <p>
                The project focuses on addressing market challenges in Thailand's climate market through enhanced
                accessibility, operational efficiency, and comprehensive traceability of carbon credits.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Table of Contents */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Table of Contents</CardTitle>
            <CardDescription>Main content covered in the document</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sections.map((section, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{section.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{section.description}</p>
                  </div>
                  <div className="text-sm text-gray-500 ml-4">หน้า {section.page}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Highlights */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Key Highlights</CardTitle>
            <CardDescription>Important topics covered in the document</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">TVER Program Integration</h4>
                    <p className="text-sm text-gray-600">Tokenization of Thailand Voluntary Emission Reduction credits</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Polygon Blockchain</h4>
                    <p className="text-sm text-gray-600">Built on Polygon network with ERC-1155 multi-token standard</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Enhanced Traceability</h4>
                    <p className="text-sm text-gray-600">Complete transparency and traceability throughout token lifecycle</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Market Accessibility</h4>
                    <p className="text-sm text-gray-600">Improved access to Thailand's carbon credit market</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">ESG Compliance</h4>
                    <p className="text-sm text-gray-600">Supports ESG reporting and carbon offsetting requirements</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Climate Action</h4>
                    <p className="text-sm text-gray-600">Advancing Thailand's climate goals and carbon neutrality</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Download Section */}
        <div className="text-center">
          <Card className="inline-block p-8">
            <div className="flex flex-col items-center space-y-4">
              <FileText className="h-12 w-12 text-green-600" />
              <h3 className="text-xl font-semibold">Ready to Learn More?</h3>
              <p className="text-gray-600 max-w-md">
                Download the White Paper to read comprehensive details about the TVER Tokenization project
              </p>
              <Button size="lg" asChild>
                <a
                  href="https://asset.blockedge.co/T-Ver-Whitepaper.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Document
                </a>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
