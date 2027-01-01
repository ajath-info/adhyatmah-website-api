// Replaces the full request list with only the viewer's own status
const toViewerRecording = (booking, userId) => {
  const { recordingRequests, ...item } = booking;
  const mine = recordingRequests?.find((r) => String(r.user?._id || r.user) === String(userId));
  item.myRecordingStatus = mine?.status || null;
  return item;
};

module.exports = { toViewerRecording };