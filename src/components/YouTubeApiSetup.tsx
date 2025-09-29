import { useState, useEffect } from "react";
import { AlertCircle, Key } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface YouTubeApiConfig {
  apiKey: string | null;
  isConfigured: boolean;
}

export function useYouTubeApi() {
  const [config, setConfig] = useState<YouTubeApiConfig>({
    apiKey: localStorage.getItem("youtube_api_key"),
    isConfigured: !!localStorage.getItem("youtube_api_key")
  });

  const setApiKey = (key: string) => {
    localStorage.setItem("youtube_api_key", key);
    setConfig({ apiKey: key, isConfigured: true });
  };

  const clearApiKey = () => {
    localStorage.removeItem("youtube_api_key");
    setConfig({ apiKey: null, isConfigured: false });
  };

  return { config, setApiKey, clearApiKey };
}

export function YouTubeApiSetup({ onComplete }: { onComplete: () => void }) {
  const [tempKey, setTempKey] = useState("");
  const [error, setError] = useState("");
  const { setApiKey } = useYouTubeApi();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Test the API key
    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&maxResults=1&key=${tempKey}`
      );
      
      if (response.ok) {
        setApiKey(tempKey);
        onComplete();
      } else {
        setError("Invalid API key. Please check your key and try again.");
      }
    } catch (err) {
      setError("Failed to validate API key. Please try again.");
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="w-5 h-5" />
          YouTube API Configuration
        </CardTitle>
        <CardDescription>
          To fetch real YouTube videos, you need to configure your YouTube Data API v3 key.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>For production use:</strong> Connect to Supabase to securely store your API key.
            This temporary solution stores the key in localStorage for demonstration purposes only.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <h3 className="font-medium text-sm">How to get a YouTube API key:</h3>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Cloud Console</a></li>
            <li>Create a new project or select an existing one</li>
            <li>Enable the YouTube Data API v3</li>
            <li>Go to Credentials and create an API key</li>
            <li>Optionally, restrict the key to your domain</li>
          </ol>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="password"
              placeholder="Enter your YouTube API key"
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              className="font-mono"
            />
          </div>
          
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90">
            Configure API Key
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}