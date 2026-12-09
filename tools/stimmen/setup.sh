#!/usr/bin/env bash
# Einmalig: Python-Pakete für die kostenlose Vertonung (CPU reicht, Grafikkarte wird genutzt, falls vorhanden)
set -e
pip install -q edge-tts faster-whisper "av<16" num2words
pip install -q torch torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install -q chatterbox-tts
pip install -q qwen-tts soundfile "av<16"   # Qwen3-TTS (Hauptweg nach ElevenLabs)
echo "Stimmen-Werkzeug bereit."
