/** FilterFresh health endpoint: reports service and coach key presence (never the key). */
module.exports = (req, res) => {
  res.status(200).json({
    ok: true,
    app: 'FilterFresh',
    backend: 'java-spring-boot (backend/) + serverless coach (api/coach.js)',
    coachKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    model: 'gemini-3.5-flash-lite',
  });
};
