import { NextResponse } from 'next/server'
import { runAllConnectionTests } from '@/lib/supabase'

export async function GET() {
  try {
    const results = await runAllConnectionTests()
    
    return NextResponse.json({
      success: true,
      message: 'Connection tests completed',
      results
    })
  } catch (error) {
    console.error('Connection test error:', error)
    
    return NextResponse.json({
      success: false,
      message: 'Connection test failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}