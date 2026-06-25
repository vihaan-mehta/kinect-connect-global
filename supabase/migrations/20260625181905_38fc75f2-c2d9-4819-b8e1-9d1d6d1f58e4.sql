ALTER PUBLICATION supabase_realtime ADD TABLE public.kinect_applications;
ALTER TABLE public.kinect_applications REPLICA IDENTITY FULL;