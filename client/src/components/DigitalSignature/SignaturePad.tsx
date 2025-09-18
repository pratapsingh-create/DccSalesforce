import React, { useRef, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from '../../store/store'
import { createSignature } from '../../store/slices/digitalSignatureSlice'

interface SignaturePadProps {
  documentId: string
  documentType: string
  signerName: string
  signerEmail?: string
  signerRole: string
  onSignatureComplete?: (signatureData: string) => void
  onCancel?: () => void
}

const SignaturePad: React.FC<SignaturePadProps> = ({
  documentId,
  documentType,
  signerName,
  signerEmail,
  signerRole,
  onSignatureComplete,
  onCancel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [isEmpty, setIsEmpty] = useState(true)
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = 400
    canvas.height = 200

    // Set drawing styles
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    setIsDrawing(true)
    setIsEmpty(false)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    setIsDrawing(false)
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setIsEmpty(true)
  }

  const saveSignature = async () => {
    const canvas = canvasRef.current
    if (!canvas || isEmpty) return

    const signatureData = canvas.toDataURL('image/png')
    
    // Get current location if available
    let location: { latitude: number; longitude: number } | undefined

    if (navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject)
        })
        location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
      } catch (error) {
        console.log('Location not available')
      }
    }

    const signaturePayload = {
      documentId,
      documentType,
      signatureData,
      signerName,
      signerEmail,
      signerRole,
      location,
    }

    dispatch(createSignature(signaturePayload))
    
    if (onSignatureComplete) {
      onSignatureComplete(signatureData)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <div className="mb-4">
        <h3 className="text-lg font-medium text-gray-900">Digital Signature</h3>
        <p className="text-sm text-gray-600">Please sign below to complete the document</p>
      </div>

      <div className="mb-4">
        <div className="text-sm text-gray-700 space-y-1">
          <p><strong>Document:</strong> {documentType.replace('_', ' ').toUpperCase()}</p>
          <p><strong>Signer:</strong> {signerName}</p>
          <p><strong>Role:</strong> {signerRole}</p>
        </div>
      </div>

      <div className="border-2 border-gray-300 rounded-lg mb-4">
        <canvas
          ref={canvasRef}
          className="w-full cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
      </div>

      <div className="text-xs text-gray-500 mb-4">
        Sign above using your mouse or touch screen
      </div>

      <div className="flex items-center justify-between space-x-3">
        <button
          onClick={clearSignature}
          className="btn-secondary flex-1"
        >
          Clear
        </button>
        {onCancel && (
          <button
            onClick={onCancel}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
        )}
        <button
          onClick={saveSignature}
          disabled={isEmpty}
          className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Sign Document
        </button>
      </div>

      <div className="mt-4 text-xs text-gray-500 text-center">
        By signing, you agree that this constitutes a legal signature and has the same legal effect as a handwritten signature.
      </div>
    </div>
  )
}

export default SignaturePad