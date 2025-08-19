import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { 
  Calendar, 
  Users, 
  Clock,
  Video,
  CheckCircle,
  AlertTriangle,
  Star,
  ExternalLink
} from 'lucide-react';
import { useSupabase } from '../SupabaseProvider';
import { projectId } from '../../utils/supabase/info';

interface ExpertSession {
  id: string;
  title: string;
  expert: string;
  date: string;
  time: string;
  attendees: number;
  maxAttendees: number;
  zoomLink?: string;
  description: string;
}

export function ExpertSessions() {
  const [sessions, setSessions] = useState<ExpertSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedSession, setSelectedSession] = useState<ExpertSession | null>(null);
  const [showSessionDetails, setShowSessionDetails] = useState(false);
  const supabase = useSupabase();

  useEffect(() => {
    fetchSessions();
  }, []);

  const getAccessToken = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token;
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  };

  const fetchSessions = async () => {
    try {
      setLoading(true);
      
      const accessToken = await getAccessToken();
      if (!accessToken) {
        setMessage('Authentication required. Please sign in again.');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/community/expert-sessions`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSessions(data);
      } else {
        setMessage('Failed to load expert sessions');
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setMessage('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const joinSession = async (sessionId: string) => {
    try {
      setLoading(true);
      setMessage('');

      const accessToken = await getAccessToken();
      if (!accessToken) {
        setMessage('Authentication required. Please sign in again.');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/community/expert-sessions/join`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ sessionId }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setMessage(result.message);
        // Update the session to show the user has joined
        setSessions(prev => prev.map(session => 
          session.id === sessionId 
            ? { ...session, attendees: session.attendees + 1 }
            : session
        ));

        // If there's a Zoom link, show it
        if (result.zoomLink) {
          setSelectedSession(prev => prev ? { ...prev, zoomLink: result.zoomLink } : null);
        }

        setTimeout(() => setMessage(''), 5000);
      } else {
        setMessage(result.error || 'Failed to join session');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error joining session:', error);
      setMessage('Network error occurred');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const openSessionDetails = (session: ExpertSession) => {
    setSelectedSession(session);
    setShowSessionDetails(true);
  };

  const joinZoomMeeting = (zoomLink: string) => {
    // Open Zoom link in new window/tab
    window.open(zoomLink, '_blank');
  };

  const getSessionStatus = (date: string, time: string) => {
    const sessionDateTime = new Date(`${date} ${time}`);
    const now = new Date();
    const diffHours = (sessionDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 0) {
      return { status: 'past', label: 'Completed', color: 'bg-gray-100 text-gray-800' };
    } else if (diffHours < 1) {
      return { status: 'live', label: 'Live Now', color: 'bg-green-100 text-green-800' };
    } else if (diffHours < 24) {
      return { status: 'today', label: 'Today', color: 'bg-blue-100 text-blue-800' };
    } else {
      return { status: 'upcoming', label: 'Upcoming', color: 'bg-purple-100 text-purple-800' };
    }
  };

  if (loading && sessions.length === 0) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {message && (
        <Alert className={message.includes('Successfully') ? 'border-green-200 bg-green-50' : ''}>
          {message.includes('Successfully') ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4" />
          )}
          <AlertDescription className={message.includes('Successfully') ? 'text-green-800' : ''}>
            {message}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Expert Sessions</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {sessions.map((session) => {
              const sessionStatus = getSessionStatus(session.date, session.time);
              const attendancePercentage = (session.attendees / session.maxAttendees) * 100;

              return (
                <Card key={session.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{session.title}</h4>
                          <p className="text-muted-foreground">with {session.expert}</p>
                        </div>
                        <Badge className={sessionStatus.color}>
                          {sessionStatus.label}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-muted-foreground">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(session.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {session.time}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center text-muted-foreground">
                            <Users className="w-4 h-4 mr-1" />
                            {session.attendees}/{session.maxAttendees} attending
                          </div>
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${Math.min(attendancePercentage, 100)}%` }}
                            />
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => openSessionDetails(session)}
                          >
                            Details
                          </Button>
                          
                          {sessionStatus.status === 'live' ? (
                            <Button 
                              size="sm"
                              onClick={() => session.zoomLink && joinZoomMeeting(session.zoomLink)}
                              className="bg-green-600 hover:bg-green-700"
                              disabled={!session.zoomLink}
                            >
                              <Video className="w-4 h-4 mr-2" />
                              Join Now
                            </Button>
                          ) : sessionStatus.status === 'past' ? (
                            <Button size="sm" variant="outline" disabled>
                              Completed
                            </Button>
                          ) : (
                            <Button 
                              size="sm"
                              onClick={() => joinSession(session.id)}
                              disabled={loading || session.attendees >= session.maxAttendees}
                            >
                              {loading ? 'Joining...' : 
                               session.attendees >= session.maxAttendees ? 'Full' : 'Register'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          {sessions.length === 0 && !loading && (
            <div className="text-center p-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-medium mb-2">No Sessions Available</h3>
              <p className="text-muted-foreground">
                Check back later for upcoming expert sessions
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Session Details Modal */}
      <Dialog open={showSessionDetails} onOpenChange={setShowSessionDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedSession?.title}</DialogTitle>
            <DialogDescription>
              Learn more about this expert session and register to attend.
            </DialogDescription>
          </DialogHeader>

          {selectedSession && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="font-medium">{selectedSession.expert}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(selectedSession.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{selectedSession.time}</span>
                </div>
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>{selectedSession.attendees}/{selectedSession.maxAttendees} registered</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">About This Session</h4>
                <p className="text-muted-foreground">{selectedSession.description}</p>
              </div>

              {selectedSession.zoomLink && (
                <Alert className="border-blue-200 bg-blue-50">
                  <Video className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    You're registered! The Zoom link will be available when the session starts.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <h4 className="font-medium">What to Expect</h4>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Interactive Q&A session</li>
                  <li>• Practical tips you can implement immediately</li>
                  <li>• Access to session recording</li>
                  <li>• Follow-up resources and materials</li>
                </ul>
              </div>

              <div className="flex space-x-2">
                {selectedSession.zoomLink ? (
                  <Button 
                    className="flex-1"
                    onClick={() => joinZoomMeeting(selectedSession.zoomLink!)}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Join Zoom Session
                  </Button>
                ) : (
                  <Button 
                    className="flex-1"
                    onClick={() => joinSession(selectedSession.id)}
                    disabled={loading}
                  >
                    {loading ? 'Registering...' : 'Register for Session'}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setShowSessionDetails(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}