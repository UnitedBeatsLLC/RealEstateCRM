import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getWorkspaceScope } from '@/lib/workspace-context';
import { synthesizeSpeech } from '@/lib/voice';
import { getVoiceConfig } from '@/lib/voice-config';

/**
 * Chat voice-reply (TTS) endpoint.
 *
 * The voice settings panel has long advertised TTS providers "natively
 * integrated with the ChatGPT agent", but `synthesizeSpeech` had zero callers
 * and the claim was false. This endpoint is the backing: it synthesizes an
 * assistant message to audio so the AI chat can play replies aloud.
 *
 * Honest about simulation mode: when the workspace TTS provider is SIMULATION
 * (the default with no configured key) there is no audible audio, so this
 * returns a JSON state instead of a buffer the browser would fail to decode.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { workspaceSlug: workspaceId } = await getWorkspaceScope(session);
    if (!workspaceId) {
      return NextResponse.json({ error: 'No workspace context' }, { status: 400 });
    }

    let body: { text?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const text = (body.text || '').trim();
    if (!text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }

    // Refuse to present simulation placeholders as playable audio.
    const config = await getVoiceConfig(workspaceId);
    if (config.provider === 'SIMULATION') {
      return NextResponse.json({
        simulation: true,
        error: 'TTS simulation mode is active for this workspace — no audible audio is available. Configure an OpenAI or ElevenLabs provider in Settings → Voice to enable spoken replies.',
      });
    }

    const audio = await synthesizeSpeech(workspaceId, text);
    const contentType =
      config.provider === 'ELEVENLABS' ? 'audio/mpeg' : 'audio/mpeg';

    return new NextResponse(new Uint8Array(audio), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('TTS API Error:', error);
    return NextResponse.json(
      { error: (error as Error).message || 'Speech synthesis failed.' },
      { status: 500 },
    );
  }
}
