/* GooPub landing page: the animated logo. The mark in the top bar and the full logo in the footer are
   assembled from their own pieces, rest, leave and are assembled again. The still images stay in the
   page as the fallback: when this file is missing, late or fails, or the visitor asks for less motion,
   they are simply shown. */
(function () {
  "use strict";

  var CFG = window.GOOPUB_CONFIG || {};
  var root = document.documentElement;
  var NS = "http://www.w3.org/2000/svg";
  var TAU = Math.PI * 2;
  var REST_DEFAULT = 8;   // seconds, used when LOGO_REST_SECONDS in config.js is missing or not a number
  var BEAT = 0.5;         // seconds per beat: the choreography is written in beats, like the logo film
  var LEAD = 0.12;        // the page starts this many beats before beat 0, where the play button is still nothing

  /* ------------------------------------------------------------------
     The artwork: one outline per piece of the logo, in the logo's own
     pixel space (1254 x 1254), traced from the brand file and rounded to
     0.1. Each entry is [x, y, outline]: the point the piece moves about
     (its middle; for the letters of the name, the foot of the edge they
     land on) and its outline. The mark's four pieces are shared by both logos.
  ------------------------------------------------------------------ */
  var ART = {
    petalOut: [339.5, 480.9, "M485 719.8l-12.8-5.3c-2.5-1-18.2-8.8-20.4-10.1l-17.4-10.7c-3-1.7-5.9-3.7-8.8-5.8l-11.1-8.3-3.7-3c-10-7.7-27.2-24.6-36.4-35.6l-3.8-4.4c-1.7-1.9-2.7-3.1-6.6-8.1-4.1-5.1-10.5-13.8-13.6-18.5l-7.2-10.9-3.3-5.2c-4.1-6.4-6.4-10.2-9.8-16.1l-8.5-15.6c-3.5-6.7-7.5-14.8-9.7-19.6l-6-13-10-24-6-15.8-6.4-18.5-6.5-20.2-3.6-12-8.4-30.7c-.5-1.7-.9-3.8-1.4-7.9l-.7-6.6c-.5-4.2-.4-8.1.6-14.8 1.7-11.9 7-23.4 15.3-32.8 7.1-8.3 19.7-15.9 29.8-18.1 5.1-1.2 6.5-1.4 9.2-1.7 3.2-.3 12.1-.2 17 .2l23.1 2.1c5.1.3 10.9.9 11.4 1.3.4.2.5.4.4 1.2l-1.1 9.6c-.1.8-.7 9.6-1.1 16.5l-1.4 18.7-.6 14.4c-.4 7.8-.4 47 0 55.4l1.1 22.2 2.1 22.7.9 7.1c.5 4.1.9 6.8 1.7 11.6l.7 4.9c.5 3.1 2.2 12.3 3.3 17l2.2 10.5c1.6 7.7 2.6 11.8 4.3 17.2l1.4 5.2c2.1 7 7.2 22.6 9.1 27.2l3.7 9.8 5.1 11.6c3.3 7.1 6.7 14 9.6 19.5l5.3 9.1 4.3 6.9 3.9 6c6.5 9.8 6.7 10 14.2 19.4 7.9 9.8 12.9 15.2 24.5 26.1 6.1 5.7 18.5 16.1 21.5 17.8 1.4.9 2.9 2.1 2.9 2.3 0 .4-1.3.3-2.3-.2z"],
    petalIn: [443.3, 328.4, "M399.5 542.1c-.5-.7-1.3-4.1-1.6-6.3-.4-2.9-.7-4.2-1.4-7-.5-2-1.1-5.5-1.4-7.7l-.7-4.6c-1.4-8.2-2.1-12.6-2.5-15.7l-2.5-19.7-.6-7.2c-.9-9.6-1-11.5-1.4-18.4l-.8-13.4c-.6-9.2-.6-45.7 0-56.2l1.7-28.3 1.4-18.6 3.3-29.4.9-6.7c.8-7.7 1.8-13 3.5-18.6l1.8-5.9.6-1.3c.4-1.4 3.7-8.2 5.6-11.5 4.4-7.7 10.4-14.5 18.5-21 7.5-6.1 19.3-11.6 27.4-12.8l2.3-.5c3.5-1.1 16.9-1 21.7.2l2.6.5c.7 0 7.8 2 9.5 2.7l46.4 15.5 17.7 5.9c4.4 1.4 10.7 3.7 10.9 4 .2.3.1.5-.3.8l-7.9 5.1c-1.5.8-7.4 4.8-10.9 7.3l-4.2 3c-3.1 2.1-12 9.1-17.7 13.9-12.4 10.5-28.5 26.4-36.4 36.1l-6.5 7.7-9.4 12-6.6 9.4c-5.6 8.1-10.3 15.4-12.2 18.9l-5.1 8.8-6.3 11.4c-1 1.6-4.3 8.3-6 12l-6.9 15.3-3 7.5c-.9 1.9-2.4 5.7-3 7.7l-6 17.5-5.6 20.5-1.9 8.3-3.3 18.5-1.9 14-.8 13.5-.2 7.7c0 3.3-.1 4.5-.4 4.9-.2.2-.4.3-.4.2z"],
    G: [684.8, 514.3, "M655.6 760.4c-9.1-.6-16.4-1.2-18.5-1.6l-3.1-.4c-2.8-.3-17.3-2.5-17.7-2.8l-3.8-.7c-5.3-1-12.7-2.8-23.5-5.7-7.4-2-12.1-3.5-21.1-6.9l-4.9-1.8c-3.4-1.3-10-4.2-18.5-8.2-5.1-2.3-18.1-9.5-22.3-12.2l-5.2-3.3c-3.5-2.1-4.5-2.9-10.4-7.1-14.5-10.5-29.9-24.9-40.2-37.6l-3.2-3.8c-7-8.7-16-22.8-21.4-33.7-4.4-8.8-8.4-18.3-10.3-24.1l-1.5-4.3-3.5-11.9-2.5-10.8-1.4-7.6-1.5-11.1-.6-6.3c-.9-8-.9-34.7 0-39.7l.6-5.2c.5-5.1 1-9.1 1.5-11.5l3.3-17.2c.4-2.1.9-4.4 1.6-6.6l2.7-9.9 3-9.8 5-13.8c.3-1.1 1.5-4.1 2.8-7l5.3-12.4c0-.5 7.7-15.7 11.9-23.5 4.9-8.9 16.6-27 22.6-34.8l2.9-3.8c11.6-15.5 26.7-31.8 43.3-46.6 3.1-2.8 11.7-9.8 16.2-13.3 6.7-5.1 7.9-6.1 11.3-8.4l4.5-3.2 10.3-6.7c3.9-2.6 11.1-6.8 15.5-9.2l3.6-1.9c3.8-2.1 16.4-8.3 19.7-9.8l13.3-5.4 17.7-6.3c3.6-1.3 20.4-5.9 24.5-6.6l13.8-2.8 10.7-1.6c4.5-.6 14.2-1.5 18.4-1.7l8.4-.5c7.8-.5 23.1-.2 31.9.7 6.2.6 8.1.8 11 1.3l4.3.6c3.2.4 15.2 2.7 17.7 3.4l11.2 2.8c3.4.8 16.4 5.2 20.4 6.8l13.2 5.4c.4 0 16 7.7 18.4 9.1 12.3 7 19.5 11.7 26.2 16.9l4.8 3.6c4.5 3.5 11.7 9.6 16.1 13.7 3.6 3.4 14 14.2 16.3 17l3.4 4.1c2.3 2.6 2.5 3 2.3 3.6-.1.2-2.5 2.4-5.3 4.9l-64.3 55.4-9 7.9c-3.3 3-5.5 4.8-5.9 4.8-.2 0-1.2-1.1-2.3-2.3-5.8-6.9-14.3-15.4-19.2-19.2-7.2-5.5-10-7.5-14.6-10.4-4.5-2.9-13.8-7.7-17.9-9.3l-10.2-4-11.4-3.1c-2-.7-12.6-2.6-18.2-3.2-10.2-1.1-24.4-1.1-35.3.2-9.2 1.1-20.5 3.3-27.5 5.4-8.7 2.7-10.4 3.2-15.7 5.4l-5.4 2.1c-5.3 2.2-18.4 8.9-23.8 12.2-8.7 5.4-14.7 9.6-21.2 14.7-8 6.2-21 18.7-27.1 25.9-5.3 6.4-7.4 9.1-9.4 11.9l-3.8 5.2c-3.8 5.1-8.4 12.9-12.8 21.6-2.6 5-3.3 6.5-5.6 11.9-4.6 10.5-8.8 24.8-10.6 35.5l-.7 4.2-1.2 11.2c-.6 7 .2 23.4 1.4 28.4l1 4.9c.7 3.6 2 8.7 3 11.6l2.2 6.6 2.9 6.8c3.7 8.4 10.8 19.3 17.8 27.3 5.6 6.4 13.8 14.1 18.9 17.7 8.5 6.1 8.5 6.1 14.1 9.4 6.4 3.8 12.1 6.6 20.4 9.8l3.6 1.5c1.7.9 19.7 5.9 23.8 6.6l4.3.7c4.7.9 8.9 1.4 12.4 1.7l7.3.7c4.8.5 19.6.7 25.1.4 8.2-.5 18.2-1.6 23-2.5l5.7-1.2c3.8-.7 10.3-2.2 11.8-2.7l3.1-.9c3.6-.9 7.8-2.2 10.4-3.2l5.4-2.1 2.5-1c3.5-1.4 7.1-3 12-5.4 10.3-5.3 14.4-7.7 27-16.6 5.8-4 17.5-14.9 23.6-21.9 8-9.2 15.9-20.4 19.8-28 1.1-2.4 1.2-2.7.9-3-.3-.4-6.5-.4-51.8-.5-28.3-.1-51.6-.3-51.7-.4-.6-.4-.6-.4 2.4-10.6l14.4-47.6 5.5-17.8c.4-1.9 2.3-8.3 3.3-11.1l.8-2.6c0-.2.2-.7.5-.9.5-.5.8-.5 102.4-.5 93.8 0 101.9 0 102.2.4.4.3.4 2.4.3 24.3 0 16.2-.2 24.3-.3 25.1l-1.2 10.2-1 6.6c-.9 5.7-1.3 8-1.9 10.9l-.9 4.2c-1.2 6.2-1.7 8.1-4 16.1-1.9 6.7-3.5 11.8-6 18.5l-2.8 7.2-.7 1.5c-.3 1.1-3.4 8.2-5.5 12.8-4.8 10.2-15.3 28.9-19.6 34.7l-3 4.2c-6.5 9.6-17.8 23-27.8 32.9-15.8 15.6-30.7 27.2-48.6 38l-8.9 5.3c-15.2 8-16.4 8.6-24.7 12.1l-4.7 2c-10.5 4.6-32.9 11.6-46 14.5l-6.9 1.6-6.6 1.2c-5.7 1.2-15 2.5-22.8 3.4l-9.1 1-18.3 1.3c-6.8.4-28.5.2-38.5-.4z"],
    play: [663, 496.6, "M630.4 561.7c-4.9-1.6-8.9-6.4-9.8-12-.6-3.7-.6-103.6 0-106.4 1.2-5.5 5-10 9.9-11.6 5.1-1.7 9.4-1 15.8 2.8l23.5 14.3 54.3 33.6c5.9 3.5 8 6 9.4 11 .9 3.1.6 6.6-.9 10.1-1.8 4.5-3.7 6.1-15.5 12.8l-26.3 15.7-42.2 25.4c-4.5 2.7-7.6 4.3-9.3 4.6-2.5.5-6.9.3-8.9-.3z"],
    w0: [329.2, 976, "M222.5 975.7l-9.8-1.1-2.5-.5c-2.9-.4-6.6-1.2-7.6-1.6l-2-.6c-1.8-.5-6.1-2-9.6-3.4-24.6-9.8-44.3-30.4-53.9-56.3-.9-2.6-2.8-9.2-3.2-11.2l-.5-2.4c-1.4-5.7-1.7-9.2-1.8-18.7-.1-8.2.2-14.1 1.2-18.6l.6-3c2.3-12.7 9.5-28.4 17.9-39.4 6.2-8.2 14.1-16 21.5-21.2 8-5.6 19.9-11.6 28.1-13.9l4.2-1.3c4.8-1.4 10.6-2.5 16.7-3 4.1-.3 18.3-.3 21.7 0 11.1 1.1 22.5 4.1 31.3 8.1 10.6 4.9 18.2 9.8 26.5 17 5.4 4.8 11.7 11.7 13 14.2.7 1.3.6 4-.1 5.3-.8 1.5-1.6 2.3-4.4 4.2l-6 4.3c-3.7 2.8-5.6 4.2-7.8 5.6l-9.4 6.6-2 1.2-3.9-.1-4-4.2c-5.6-5.7-11.9-10.4-17.5-13-9.9-4.7-16.2-6.2-26.9-6.2-6.8 0-11 .7-17.4 2.9-6.2 2-9.8 4-15.7 8.4-6.9 5.2-11.3 10.5-15.8 19-1 1.8-1.4 3-3 7.2-.6 1.5-1.4 4.3-1.5 5.4l-.5 2.1c-.6 2-1 11.2-.7 15.5.3 4.2 1.1 8.2 1.8 10.1l1 3.2 1 2.5c3.8 9.2 8.9 16.1 16.6 22.3 3.7 3 8.7 6 12.2 7.3 6.8 2.6 9.2 3.3 14.2 4 5.1.7 11.3.8 14.4.2l3.5-.5c5.2-.5 14.1-4.1 19.5-7.7 4.1-2.7 5.6-4 9.2-8.1 3.3-3.8 5.4-6.9 7.3-10.8 1.5-3.2 1.7-4.4.8-4.6l-24.2-.2c-22.1-.1-23.7-.1-24.6-.5-1.4-.7-2.1-1.3-2.6-2.9-.5-1.3-.5-1.9-.5-15.6 0-14 0-14.2.5-15.3.8-1.5 1.4-2.1 2.9-2.6 1.3-.5 1.9-.5 47.2-.5 42.5 0 45.9 0 47.1.4 1.7.5 2.8 1.6 3.5 3.6.6 1.6.6 1.6.6 10.1-.1 14.2-.9 20.6-4.2 31.5-4.5 14.9-9.8 24.3-20.6 36.5-1.3 1.5-5.8 5.5-9.8 8.9-6.4 5.3-16.4 11.1-25.5 14.8-4.9 2-5.6 2.2-12.2 3.9-2.1.6-6.3 1.4-9.4 1.8l-3.3.5c-3.3.6-17 .9-21.6.4z"],
    w1: [490, 974.8, "M408.9 974.6c-9.6-.5-12.5-.9-19.1-2.6-20.7-5.3-38.1-19.3-47.6-38.3-5.1-10.2-7.8-20.9-8.1-32.1-.3-10.5 1.4-21.3 4.7-29l1-2.5c0-.5 4.7-9.4 6-11.4 3.4-5 3.9-5.6 5.7-7.8 4.4-5.4 11.7-12 17-15.3l3.1-1.9c6.7-4.2 16.9-8.1 24.8-9.4 9.5-1.6 16.8-1.9 24-1 4 .5 10.5 1.6 10.8 1.8l2.1.5c7.6 1.6 17 6 26 12.1 3.6 2.5 11.3 9.8 14.1 13.4 6.8 8.6 11 16.6 13.9 26.1l.8 2.8 1.1 5.5c.2.5.8 10 .8 13.6 0 4.2-.4 8.7-1.1 11.3l-.4 2.1c0 .9-1.5 6.9-2.5 9.8-1.3 3.8-5.3 12.6-7.1 15.3l-1.3 2c-1.4 2.5-6.5 8.8-9.5 11.9-3.3 3.4-5.8 5.6-9.9 8.6-11 8.1-25.1 13.2-39.1 14.3-4.8.3-6.5.4-10.2.2zm8.2-40.5c5.7-.8 11.8-3.7 16.9-8.1 4.8-4.1 8.6-10.1 10.4-16.1l1.1-3.5c.3-1.1.4-2.3.4-7.1 0-6.4-.3-8-2-12.7-4.5-11.9-14.2-20.2-26.5-22.6-6.9-1.4-15.8 0-21.8 3.4-7.5 4.2-12.9 10.3-16.3 18.4-1.4 3.5-2.7 10.4-2.4 13.9.7 10.5 3.8 18 10.2 24.5 3.8 3.9 8.4 6.8 13.5 8.4 6.1 2 10.3 2.4 16.5 1.5z"],
    w2: [652.5, 974.8, "M570.7 974.7l-4.9-.4c-13.5-.8-28.5-6.2-39.3-14.2-11.4-8.4-19.7-19.1-25.1-32.2-3.7-8.9-5.7-18.8-5.6-28 0-5.5.9-14.7 1.6-16.6l.5-2c.2-1.7 2.2-7.8 3.7-11.4 2.6-6.2 6.4-12.4 11.3-18.5 7.1-9 18.5-17.6 29.5-22.2 2.5-1.1 8.8-3.2 12.4-4.2 7.8-2.1 21.4-2.8 29.1-1.6 12.5 1.9 18.5 3.7 27.9 8.5 8.6 4.4 18.2 12.1 24 19.4 7.8 9.6 12.6 19.4 15 30.5 1.1 5.2 1.4 7.4 1.6 13.1.3 6.2-.7 17-1.8 19.6l-.5 2c-.2 1.5-2.2 7.5-3.6 10.6-1.8 4.4-5.1 10.4-7.6 13.8l-3.3 4.6c-.5.8-3.1 3.5-5.7 6.1-6.3 6.4-13.2 11.5-18.8 14.1-11.3 5.4-19.5 7.8-30.2 8.7-4.2.3-9.9.5-10.2.3zm7.8-40.4c6.9-1.1 13.3-4.3 18.5-9.2 3-2.9 5.1-5.7 7-9.6 3.5-7 4.1-9.7 3.9-17-.2-7.9-1.6-12.9-5.2-18.7-3.3-5.4-8.9-10.2-14.8-13-14.7-7-32.2-2.5-42 10.9-3.4 4.6-5.2 8.6-6.4 14.6-1.7 8.2-.7 15.5 3 22.8 3.2 6.3 6.8 10.2 12.4 13.9 4.1 2.7 8.9 4.5 13.9 5.2 3.7.6 5.9.6 9.7.1z"],
    w3: [663.5, 970.8, "M667.6 970.3c-1.4-.4-2.9-1.7-3.5-3-.3-.7-.4-13.4-.4-89v-88.3l.5-1.1c.7-1.3 1.3-1.9 2.9-2.7l1.2-.7h39.3c21.6 0 40.5.1 42 .3 9.1.7 18 2.7 25.5 5.8 2.8 1.2 9.4 4.8 11.4 6.2 6.2 4.6 12.3 10.7 15.8 15.8 2.5 3.6 5.7 10.2 6.7 13.5l.6 1.9c.9 2.7 1.3 4.4 2.2 9.9 1.1 6.9.4 21.2-1.3 26.7l-.5 1.8c0 1.2-2.2 6.8-4.7 11.9-5.2 10.7-15.7 21-27.1 26.7-5.5 2.6-13.4 5.3-17.8 6l-8.9 1.4-20.9.3c-19.3.2-20.6.2-21 .6-.4.4-.5 1.9-.6 26.2l-.1 25.6-.7 1.2c-.9 1.4-2.1 2.5-3.5 3-1.5.5-35.2.5-37.1 0zm78.5-98.1c8-1 15.1-6.3 18.1-13.5.9-2.3 1.4-4.9 1.5-8.8.2-6.7-1.5-11.6-5.8-16-3.4-3.7-6-5.3-10.4-6.5-4.6-1.2-5.3-1.2-23-1.2-15 0-16.6 0-17 .4-.6.6-.8 44.3-.1 45.3.3.5.6.6 2.3.7 5.2.2 32.4-.1 34.4-.4z"],
    w4: [819.5, 974.5, "M879.4 974.2c-7.6-.6-18.2-3.6-24.1-7-9.6-5.5-14.4-9.2-19.5-15.3-4.3-5.1-8-11-10.3-16.5-1.1-2.6-2.2-5.7-2.5-7.1l-1.4-5.4-.7-4c-1.1-5.4-1.1-7.9-1.2-46.9-.1-30.4 0-37.8.3-38.5.3-1.1 2.1-2.9 3.4-3.4.7-.3 3.7-.3 17.9-.3h17.1l1.3.6c1.6.8 2.2 1.5 2.8 3.2.5 1.4.5 2.1.5 39.1 0 26.6.1 38.3.3 39.8 1.7 13.1 11.2 21.3 24.6 21.3 9.4 0 16.4-3.8 21.2-11.5.9-1.5 2.6-5.6 2.9-7.4.3-1.1.4-11.7.4-41.3l.2-40.3c.2-.8 1.9-2.6 3-3.1 1-.4 2.1-.4 18.4-.4h17.4l1.2.7c1.3.9 1.9 1.6 2.5 3.2.4 1 .4 4.2.4 39 0 21.3-.1 38.6-.2 39.3l-.6 4.3c-.7 6.9-4.7 19.4-8.1 25-6.4 10.9-16.4 20.5-26.6 25.5-7.6 3.7-11.4 5.1-18.5 6.5-5.3 1.2-14.4 1.5-22.1.9z"],
    w5: [962.2, 975.8, "M1038.9 975.4c-10.3-1.4-15-2.7-20.9-5.8-3.7-1.9-7.2-4.3-9.5-6.2-2.1-1.9-2.3-1.8-2.5.7-.2 2.5-.5 3.1-1.7 4.4-1.8 2.1-.7 2-20.3 2l-17.4.1-1-.5c-1.2-.6-2.3-1.8-2.8-3-.2-.7-.3-16.4-.3-92.2v-91.4l.7-1.3c.4-.7 1-1.5 1.4-1.8 1.7-1.3 1.6-1.3 19.8-1.2h17.1l1.4.6c1.8.7 2.9 2.1 3.3 4 .2.8.3 9.6.3 28.1 0 23.7 0 26.9.4 27 .2.1.9-.4 1.9-1.3 2.1-1.9 7.5-5.9 10.2-7.5 2.3-1.4 7.1-3.4 10.3-4.3l2.4-.8c1.2-.5 5.1-1.2 9.2-1.8 3.6-.4 5.1-.5 10.8-.4 3.7.1 7.6.3 8.7.4 11.3 1.8 21.1 5.4 29 10.8l3.6 2.5c3.4 2.4 9.6 8.3 12.8 12.4 3.3 4 8.7 13 10.2 16.7 1.5 3.6 3.5 10.4 3.9 12.6l.5 2.6c1 4.7 1.4 10.5 1.3 17.7-.2 10.7-1.3 17-4.8 26.4-4.2 11.6-9.3 19.7-18.5 29.3-1.4 1.5-6.4 5.7-9.1 7.7-12 8.8-27.8 13.9-42.8 13.8-2.8 0-6.2-.2-7.6-.3zm7.2-41.2c16.4-2.4 29-16.5 29.8-33.5.4-7.7-2.1-16.3-6.5-22.6-4.8-6.7-12.7-11.9-21-13.9-3.5-.8-9.6-.9-13.6-.2-8.9 1.5-17.2 6.8-22.5 14.3-5.2 7.3-7.3 15.8-6.3 25.7.8 7.6 5 15.9 10.8 21.4 5.9 5.5 11.4 7.9 20.8 9.2 2 .2 5.3.1 8.5-.4z"],
    t0: [307.1, 1014.7, "M307.5 1029.1c-4.4-.5-8.6-3.6-10.7-7.8-1.1-2.2-1.4-3.5-1.3-6.8.1-6.2 3.4-10.8 9.8-13.2 1.9-.8 2.2-.8 5.6-.8 3.6 0 3.6 0 5.9 1 2.9 1.1 5.7 3.2 5.4 4-.2.5-3.3 3.5-3.6 3.5l-1.9-1.1c-2.2-1.5-3.7-2-6.4-1.9-3.5.2-5.6 1.6-7.3 4.8-.8 1.5-.9 1.7-.9 4 0 2 .1 2.5.7 3.7 1.1 2.2 2.3 3.4 4.4 4.4 1.8.9 2.1 1 3.9.9 2.2 0 3.4-.4 5.8-2 .8-.4 1.6-.8 1.8-.8.2 0 1.2.7 2 1.6 1.9 1.9 1.9 2.1 0 3.6-3.1 2.4-8 3.4-13.2 2.9z"],
    t1: [356.6, 1014.1, "M345.7 1028.6c-.3-.3-.3-2.8-.3-13.8l.1-13.4.5-.5c.9-.7 14-.3 16.9.5 4.3 1.3 7.1 4.6 7.3 8.8.2 3.6-1.1 6.5-3.8 8.5-.8.6-1.4 1.3-1.4 1.5 0 .2.4 1 1 1.7l2.6 3.8c2.1 3.3 2.1 3.3-1.7 3.3-3.3 0-3 .3-6-4.2-1.1-1.5-2.2-3-2.5-3.2-.7-.5-5.5-.5-5.8 0l-.3 3.4c-.1 2.2-.3 3.3-.5 3.6-.5.6-5.6.6-6.1 0zm14.7-13.3c3.9-1.4 4.2-6.7.6-8.6-1.3-.6-8-.8-8.5-.2-.5.4-.4 8.3 0 8.9.6.6 6.1.6 7.9-.1z"],
    t2: [402.8, 1014.8, "M394.1 1028.7c-.5-.4-.5-26.9 0-27.5.2-.4 1.3-.4 10.6-.5 7.6-.1 10.4 0 10.6.2.3.4.3 4.3-.1 4.8-.2.2-1.8.3-7.2.3-6 0-7 .1-7.4.4-.4.4-.5 4.7-.1 5.4.2.3 1.3.4 6.4.5 7.1.1 6.9 0 6.9 2.5 0 2.3.2 2.3-6.6 2.4-4.4.1-6 .3-6.3.5-.6.5-.6 5.1 0 5.6.3.3 2 .3 7.5.4 6.1.1 7 .1 7.3.5.4.5.4 4.1 0 4.5-.4.4-21.2.4-21.6 0z"],
    t3: [451.8, 1016.3, "M436.3 1028.7c-.3-.3 0-1.2 1.3-4l5.4-11.8c2.4-5.4 5.5-11.6 6-11.9.3-.1 1.6-.2 3.1-.2 3 0 3 0 4 2.2l10.5 22.9c.9 1.8 1 2.6.6 2.9-.2.1-1.5.2-3 .2-2.6 0-2.7 0-3.3-.6-.3-.4-.7-.9-.7-1.3l-.9-2.2c-.7-1.5-.9-1.6-1.7-1.9-1-.2-11.2-.1-12.1.1-.2.1-.6.6-.9 1.1-1.8 3.8-2.1 4.5-2.5 4.7-.8.3-5.5.1-5.8-.2zm19.4-11.3c.1-.4-.5-1.8-2.5-6.5-.9-1.8-1.3-2.4-1.7-2-.3.3-2.2 4.6-3.4 7.4-.7 1.6-.4 1.7 3.9 1.6 3.3 0 3.6-.1 3.7-.5z"],
    t4: [496.9, 1010.8, "M494.2 1028.5c-.4-.4-.4-1.5-.4-11 0-9.5-.1-10.7-.4-11-.3-.2-1.6-.4-4.3-.5-3.1-.1-3.9-.2-4.1-.5-.4-.6-.3-3.6.1-4.2l.4-.5h11.5c13.3 0 12.3-.3 12.3 2.6 0 2.6 0 2.6-4.5 2.6-2.8 0-3.8.1-4.2.4-.4.3-.4.7-.4 10.8.1 12.8.4 11.8-3.2 11.8-2 0-2.5-.1-2.8-.5z"],
    t5: [534.8, 1014.7, "M532 1028.8c-.5-.4-.7-26.3-.2-27.3.3-.6.5-.6 2.8-.7 3.9-.1 3.5-1.6 3.6 13.7 0 10.2 0 13.3-.3 13.8-.3.6-.4.6-2.9.6-1.4.1-2.8 0-3-.1z"],
    t6: [574.8, 1013.9, "M571.8 1028.7c-.4-.6-1.3-2.4-3-6.5l-6-13.9c-2.2-4.8-2.8-6.5-2.8-6.9.1-.5.4-.5 3.4-.5h3.2l4.1 9.1c2.2 5.3 3.9 9.2 4.4 9.7.1.1.4.2.6.1.2-.2 2.1-4.1 2.4-5.3l1.2-2.9c3.5-7.8 4.5-10 5-10.4.9-.8 5.5-.6 5.8.2.1.4-1.5 4.4-2.5 6.5l-9.2 21h-3.2c-2.3.1-3.2 0-3.4-.2z"],
    t7: [620.8, 1014.7, "M612.2 1028.6c-.5-.6-.5-27.2 0-27.6.3-.3 2.5-.4 10.3-.4h10l.6.7c.6.7.5 4.1-.1 4.5-.2.1-3.2.2-6.7.2-8.1 0-7.6-.2-7.7 3.1-.1 1.6 0 2.6.2 2.8.2.3 1.4.4 6.2.4 7 0 6.8-.1 6.8 2.5 0 2.6.2 2.5-6.5 2.5-4.4 0-5.8 0-6.2.3-.6.5-.6 5.3.1 5.8.3.3 2.1.4 7.2.4 8 0 7.6-.2 7.6 2.5 0 3 1.1 2.7-11 2.7-9.4 0-10.5 0-10.8-.4z"],
    t8: [700, 1016.4, "M684.5 1028.6c-.2-.3 0-1 1.5-3.9 1.9-3.9 3.4-7.2 3.6-8.2l4.6-9.7c1.2-3 2.6-5.5 3.2-5.8.7-.3 4.8-.4 5.5-.1.5.2 4.4 8.3 8.2 17.1l1.5 3.2c1.1 2.2 2.9 6.5 2.9 7 0 .3-.2.6-.4.7-.7.2-5.1.1-5.6-.2-.3-.1-1.1-1.4-1.8-2.8-.7-1.4-1.4-2.7-1.6-2.8-.9-.3-11.7-.4-12.3 0-.7.3-.7.3-2.1 3.2-.5 1.2-1.2 2.3-1.4 2.5-.8.4-5.4.3-5.8-.2zm19.1-10.9c.6-.4.6-.4-1-4.2-2.6-6-2.6-6-4.9-.6-.9 2.2-1.7 4.1-1.6 4.4.1.7 6.6 1 7.5.4z"],
    t9: [748.7, 1015.1, "M745.5 1028.5c-6.7-2.1-10-6.7-10-14 0-6.4 3.5-10.9 10.1-13.2 2-.7 2.4-.8 5.5-.8 3.1 0 3.4.1 5.7.9 2.4.8 5.5 2.7 5.8 3.5.1.3-.3.9-1.3 1.9-2 2.1-1.9 2.1-4.1.9-4.9-2.5-9.3-2.2-12.6.8-2.7 2.6-3.3 6.7-1.4 10.7 1.6 3.4 6.3 5.3 10.8 4.3 2.5-.5 2.5-.5 2.5-4.6 0-4.5-.1-4.4 2.8-4.4 3.3-.1 3.2-.3 3.2 5.8 0 4.9 0 5-.6 5.6-1.2 1.1-3.7 2.2-7.8 3.1-2.2.5-6.1.3-8.6-.5z"],
    t10: [796.4, 1014.8, "M788 1028.8c-.7-.4-.8-4.9-.6-16.7.2-9.1.2-10.4.6-10.9.4-.5.7-.5 10.3-.5 8-.1 10 0 10.3.3.5.4.6 4.2.1 4.7-.2.2-2.1.3-7.1.3-5.9 0-6.9.1-7.2.4-.6.6-.6 4.9 0 5.5.3.3 1.2.4 6.1.4 6.8 0 6.8-.1 6.8 2.3 0 2.5.2 2.4-6.5 2.6-4.2.1-5.8.3-6.1.5-.5.5-.6 5.3-.1 5.8.2.2 2.1.3 6.9.3 8.2 0 7.9-.1 8 2.6 0 1.6 0 2-.4 2.3-.5.4-20.5.4-21.1.1z"],
    t11: [846.8, 1014.7, "M834.1 1028.7c-.3-.2-.3-3.6-.3-13.8 0-12.3 0-13.6.4-13.9.3-.3 1-.3 2.8-.3 2.1.1 2.4.1 2.8.6l6.2 7.4c7.5 9.2 6.9 8.5 7.4 7.9.4-.4.4-1.3.2-7.6-.2-8.9-.4-8.4 3.3-8.3 1.4.1 2.6.2 2.8.4.4.3.4 27.2 0 27.6-.2.2-1.2.3-2.6.3h-2.4l-12.1-14.4c-.9-1-1.8-1.8-2-1.8-.5 0-.6 1.2-.6 8.6 0 5.1-.1 7.1-.3 7.3-.4.4-5.2.4-5.6 0z"],
    t12: [895.3, 1014.8, "M894.6 1028.9c-3.4-1-5.8-2.4-7.7-4.8-2.5-3.1-3.4-5.5-3.4-9.4 0-6.1 3.6-11 9.9-13.4l2.2-.8 3.8.1c3.5.1 3.9.1 5.7.9 2.4.9 5.2 3 5.2 3.9 0 .5-3 3.6-3.5 3.6l-1-.6c-1.5-1.2-3.9-2.2-6-2.3-3.7-.3-6.4 1-8.3 4.1-1 1.7-1.1 1.9-1.2 4.1-.1 2.2-.1 2.4.7 4.1 1.2 2.7 3 4.2 6 5 2.8.7 6.8-.1 8.5-1.8 1.1-1 1.7-.8 3.5 1 1.8 2 1.8 2.2-.6 4-2.5 1.9-5.3 2.7-9.3 2.6-1.9 0-3.7-.1-4.5-.3z"],
    t13: [944, 1012.6, "M941.3 1028.7c-.2-.2-.3-2.3-.5-5.2l-.1-4.9-10.2-16.6c-.2-.2-.3-.6-.2-.8.2-.6 5.9-.6 6.5-.1l3.4 5c3.7 5.7 4.1 6.3 4.6 6.1.4-.2 1.8-2.1 5.1-7.6 2.5-4.1 2.2-3.8 5-3.8 2.6 0 3.1.1 3.1.7 0 .3-1 2.1-2.2 4.1-2.7 4.2-6.2 10.3-7.3 12.3l-.7 1.4v4.5c0 3.7-.1 4.5-.4 4.8-.6.5-5.7.6-6.1.1z"]
  };
  var MARK = ["petalOut", "petalIn", "G", "play"];                 // drawing order, back to front
  var WORD = [["w2", 4, 1], ["w3", 4.25, -1], ["w1", 4.5, 1], ["w4", 4.75, -1], ["w0", 5, 1], ["w5", 5.25, -1]];   // letter, landing beat, direction of travel
  var TAG = ["t7", "t6", "t8", "t5", "t9", "t4", "t10", "t3", "t11", "t2", "t1", "t12", "t13", "t0"];             // CREATIVE AGENCY, from the centre outwards
  var RULES = [[154.25, 1016.25, 246.5], [1007.25, 1014.5, 1007.25]];   // the two rules: x, y, and the end they grow from (92.25 x 4.75)
  var GC = [688.2, 507.3];         // centre of the G's ring
  var A_MARK = [614, 495.8];       // middle of the mark
  var A_LOCKUP = [626.6, 629.9];   // middle of the whole logo
  var TAG_X = 625.6;               // the tagline gathers on this line

  /* The two logos on the page. `view` is the part of the artwork the still image shows, measured on the
     PNG itself, so the drawing lands exactly on it (mark-white.png stops 35 px short of the G's foot:
     `crop` cuts the drawn mark on the same line). `end` is the beat on which everything has settled and
     `out` the seconds the exit takes. The film brings its pieces in from off screen; here they start
     close by (`turn` in radians round the G and `far` in logo px for the fan blades, `run` for the
     letters) and fade up over the first part of the way, so nothing crosses the page. */
  var KINDS = {
    mark: { view: [261.69, 229.96, 704.62, 495.94], crop: true, full: false, end: 3.3, out: 0.35, turn: -0.5, far: 50, run: 0 },
    lockup: { view: [130.98, 229.97, 991.1, 800.03], crop: false, full: true, end: 8, out: 0.4, turn: -0.75, far: 130, run: 230 }
  };

  /* ---------- Motion maths: the film's own, every value a pure function of time ---------- */
  function prog(u, a, b) { var x = (u - a) / (b - a); return x < 0 ? 0 : x > 1 ? 1 : x; }
  function outCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function inCubic(t) { return t * t * t; }
  function outExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function inBack(t) { return 2.70158 * t * t * t - 1.70158 * t * t; }
  // CSS-style cubic-bezier(x1, y1, x2, y2), solved by bisection
  function bezier(x1, y1, x2, y2) {
    function b(p1, p2, t) { return 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t; }
    return function (x) {
      var lo = 0, hi = 1, m;
      for (var i = 0; i < 26; i++) { m = (lo + hi) / 2; if (b(x1, x2, m) < x) lo = m; else hi = m; }
      return b(y1, y2, (lo + hi) / 2);
    };
  }
  // A damped spring's step response in closed form (mass 1): 0 before beat u0, settles at 1, overshoots when underdamped.
  function spring(u, u0, stiffness, damping) {
    var t = (u - u0) * BEAT;
    if (t <= 0) return 0;
    var w0 = Math.sqrt(stiffness), z = damping / (2 * w0);
    if (z < 1) {
      var wd = w0 * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
    }
    if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    var s = Math.sqrt(z * z - 1), r1 = -w0 * (z - s), r2 = -w0 * (z + s), c2 = -r1 / (r2 - r1);
    return 1 - ((1 - c2) * Math.exp(r1 * t) + c2 * Math.exp(r2 * t));
  }
  // Damped ring starting at 1 (wobble) or at 0 (ring); t in beats
  function wobble(t, freq, damp) { return t < 0 ? 0 : Math.exp(-damp * t) * Math.cos(TAU * freq * t); }
  function ring(t, freq, damp) { return t < 0 ? 0 : Math.exp(-damp * t) * Math.sin(TAU * freq * t); }
  var G_EASE = bezier(0.5, 0, 0.72, 0.88);   // the G's sweep arrives with speed: the stop is the hit

  /* ---------- Drawing: per frame only transform, opacity and the G's clip are written ---------- */
  var zoom = 1, zx = 0, zy = 0;   // the whole logo's pop: a zoom about its middle, folded into every piece

  // One piece, moved about its own point (ART) or the point given: shift, turn, lean, stretch, fade.
  function put(part, dx, dy, rot, sx, sy, skew, alpha, px, py) {
    var tf = "", op = alpha >= 0.999 ? "" : alpha <= 0.001 ? "0" : alpha.toFixed(3);
    if (Math.abs(sx) < 0.001 || Math.abs(sy) < 0.001) op = "0";
    if (op === "0") tf = part.tf;                      // unseen: leave the transform alone
    else if (dx || dy || rot || skew || sx !== 1 || sy !== 1 || zoom !== 1) {
      if (px === undefined) { px = part.x; py = part.y; }
      var c = Math.cos(rot), s = Math.sin(rot);
      var a = c * sx * zoom, b = s * sx * zoom, k = (c * skew - s) * sy * zoom, d = (s * skew + c) * sy * zoom;
      var e = zx + (px + dx - zx) * zoom - a * px - k * py, f = zy + (py + dy - zy) * zoom - b * px - d * py;
      tf = "matrix(" + a.toFixed(4) + " " + b.toFixed(4) + " " + k.toFixed(4) + " " + d.toFixed(4) + " " + e.toFixed(2) + " " + f.toFixed(2) + ")";
    }
    if (tf !== part.tf) { part.tf = tf; if (tf) part.el.setAttribute("transform", tf); else part.el.removeAttribute("transform"); }
    if (op !== part.op) { part.op = op; if (op) part.el.setAttribute("opacity", op); else part.el.removeAttribute("opacity"); }
  }

  // How much of the G shows: a pie slice that opens clockwise from its crossbar, where the play button points.
  function sweep(p, part) {
    var d = "";
    if (part < 1) {
      var a0 = -32.5 * TAU / 360, a1 = a0 + 355 * TAU / 360 * part;
      d = "M" + GC[0] + " " + GC[1] + "L" + (GC[0] + 420 * Math.cos(a0)).toFixed(1) + " " + (GC[1] + 420 * Math.sin(a0)).toFixed(1) +
        "A420 420 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + (GC[0] + 420 * Math.cos(a1)).toFixed(1) + " " + (GC[1] + 420 * Math.sin(a1)).toFixed(1) + "z";
    }
    if (d === p.slice) return;
    if (d) p.sliceEl.setAttribute("d", d);
    if (!d !== !p.slice) { if (d) p.sweepEl.setAttribute("clip-path", "url(#" + p.id + "-sweep)"); else p.sweepEl.removeAttribute("clip-path"); }
    p.slice = d;
  }

  // A fan blade `gone` of the way out (1 = not there yet, 0 = in place): back round the G and off its rim, smaller and fainter.
  function fan(p, part, gone, press, swing) {
    var k = p.kind, dx = part.x - GC[0], dy = part.y - GC[1], d = Math.sqrt(dx * dx + dy * dy);
    var out = d + k.far * gone - 7 * press, rot = k.turn * gone + 0.045 * swing;
    var c = Math.cos(rot), s = Math.sin(rot), size = 1 - 0.45 * gone * gone;
    put(part, GC[0] + (c * dx - s * dy) * out / d - part.x, GC[1] + (s * dx + c * dy) * out / d - part.y, rot, size, size, 0, prog(gone, 1, 0.72));
  }

  /* ------------------------------------------------------------------
     The assembly at beat u. On a 0.5 s beat: the play button tumbles in
     (0); the G is drawn on round it (0.4 to 1); the two fan blades swing
     in round the G and land on 2 and 2.5; the name's letters are collected
     from both sides, centre outwards (4 to 5.25), each squashing against
     the stack and shoving it; "cha", the play button is pressed (5.75);
     "ching", it pops and CREATIVE AGENCY pops on from the centre outwards
     (6); the rules draw out (6.85 to 7.5). The top bar plays the mark only.
  ------------------------------------------------------------------ */
  function assemble(p, u) {
    var parts = p.parts, k = p.kind, i, j, q, s, hit;
    // the logo's pops: the G locks, each fan lands; "cha" tenses the whole logo and "ching" pops it
    zoom = (1 + 0.03 * wobble(u - 1, 2, 5)) * (1 + 0.012 * wobble(u - 2, 2.2, 6) + 0.014 * wobble(u - 2.5, 2.2, 6));
    zx = A_MARK[0]; zy = A_MARK[1];
    if (k.full && u > 5.5) {
      zoom = (u < 6 ? 1 - 0.022 * outCubic(prog(u, 5.62, 5.78)) : 1) * (1 + 0.045 * wobble(u - 6, 1.7, 4.2));
      zx = A_LOCKUP[0]; zy = A_LOCKUP[1];
    }

    // fan blades: pulled in round the G, head first, faster and faster; they stop dead on the beat, press into the G and ring
    fan(p, parts.petalOut, 1 - Math.pow(prog(u, 1.55, 2.5), 1.9), wobble(u - 2.5, 2.4, 5.5), ring(u - 2.5, 2.1, 5));
    fan(p, parts.petalIn, 1 - Math.pow(prog(u, 1.05, 2), 1.9), wobble(u - 2, 2.4, 5.5), ring(u - 2, 2.1, 5));

    // G: drawn on by the sweep, then it rings as it locks
    q = prog(u, 0.4, 1);
    sweep(p, q < 1 ? G_EASE(q) : 1);
    s = 1 + 0.04 * wobble(u - 1, 2.2, 5);
    put(parts.G, 0, 0, 0, s, s, 0, q > 0 ? 1 : 0, GC[0], GC[1]);

    // play button: tumbles in and lands pointing right, is nudged as the G locks, pressed on "cha" and released on "ching"
    s = spring(u, -0.12, 260, 13) * (1 + 0.1 * wobble(u - 1, 2.2, 5));
    s *= 1 - 0.26 * (outExpo(prog(u, 5.75, 5.86)) - spring(u, 6, 260, 13));
    put(parts.play, 0, 0, -2.2 * (1 - spring(u, -0.12, 190, 21)), s, s, 0, 1);
    if (!k.full) return;

    // the name: each letter runs in, stops dead against the stack, squashes and shoves the letters already there
    for (i = 0; i < WORD.length; i++) {
      q = prog(u, WORD[i][1] - 0.8, WORD[i][1]);
      s = -WORD[i][2] * k.run * (1 - Math.pow(q, 2.2));
      for (j = i + 1; j < WORD.length; j++) s += WORD[j][2] * 7 * ring(u - WORD[j][1], 1.6, 5);
      hit = wobble(u - WORD[i][1], 2.3, 5.5);
      // it leans into the run and whips back on the stop
      put(parts[WORD[i][0]], s, 0, 0, 1 - 0.13 * hit, 1 + 0.07 * hit, WORD[i][2] * (q < 1 ? 0.2 * Math.pow(q, 1.2) : 0.17 * hit), prog(q, 0, 0.3));
    }

    // CREATIVE AGENCY pops on from the centre outwards, gathering in from slightly wide spacing
    for (i = 0; i < TAG.length; i++) {
      s = spring(u, 6 + i * 0.034, 260, 13);
      put(parts[TAG[i]], (parts[TAG[i]].x - TAG_X) * 0.3 * (1 - spring(u, 6 + i * 0.034, 150, 22)), 0, 0, s, s, 0, 1);
    }
    // once the words have settled, the two rules draw out from them
    s = outExpo(prog(u, 6.85, 7.5));
    for (i = 0; i < 2; i++) put(parts["rule" + i], 0, 0, 0, s, 1, 0, 1);
  }

  /* ------------------------------------------------------------------
     The exit, x seconds in: the pieces leave the way they came, in reverse
     order and fast. Rules and tagline first, the letters back out to their
     sides, the fan blades back round the G, the G unwinds to its crossbar
     and the play button tumbles away last.
  ------------------------------------------------------------------ */
  function leave(p, x) {
    var parts = p.parts, k = p.kind, m = k.out - 0.35, i, q, s;
    zoom = 1;
    fan(p, parts.petalOut, inCubic(prog(x, m, m + 0.2)), 0, 0);
    fan(p, parts.petalIn, inCubic(prog(x, m + 0.04, m + 0.24)), 0, 0);
    q = prog(x, m + 0.08, m + 0.29);
    sweep(p, q > 0 ? 1 - inCubic(q) : 1);
    put(parts.G, 0, 0, 0, 1, 1, 0, q < 1 ? 1 : 0);
    q = prog(x, m + 0.19, m + 0.35);
    s = 1 - inBack(q);
    put(parts.play, 0, 0, -1.6 * inCubic(q), s, s, 0, 1);
    if (!k.full) return;
    for (i = 0; i < WORD.length; i++) {
      q = prog(x, 0.03 + (5 - i) * 0.024, 0.21 + (5 - i) * 0.024);
      put(parts[WORD[i][0]], -WORD[i][2] * k.run * inCubic(q), 0, 0, 1, 1, -WORD[i][2] * 0.2 * q, prog(q, 1, 0.55));
    }
    for (i = 0; i < TAG.length; i++) {
      s = 1 - inCubic(prog(x, (13 - i) * 0.006, 0.1 + (13 - i) * 0.006));
      put(parts[TAG[i]], 0, 0, 0, s, s, 0, 1);
    }
    s = 1 - inCubic(prog(x, 0, 0.12));
    for (i = 0; i < 2; i++) put(parts["rule" + i], 0, 0, 0, s, 1, 0, 1);
  }

  // The one function that paints a logo at time t (seconds): 0 to p.dur is the assembly, p.dur is the
  // finished logo, and p.dur to p.dur + p.kind.out is the exit.
  function paint(p, t) {
    t = t < 0 ? 0 : Math.min(t, p.dur + p.kind.out);
    p.t = t;
    if (t === p.dur) {                        // finished: every piece exactly in its place
      zoom = 1;
      sweep(p, 1);
      for (var id in p.parts) put(p.parts[id], 0, 0, 0, 1, 1, 0, 1);
    } else if (t < p.dur) assemble(p, t / BEAT - LEAD);
    else leave(p, t - p.dur);
  }

  /* ---------- Building a logo: an inline SVG laid over its still image ---------- */
  function make(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function build(box, index) {
    var kind = KINDS[box.getAttribute("data-logo")], img = box.querySelector("img"), v = kind.view, i, r;
    var p = { box: box, kind: kind, name: box.getAttribute("data-logo"), id: "goopub-logo-" + index, parts: {}, slice: "",
      dur: (kind.end + LEAD) * BEAT, t: 0, t0: null, from: 0, on: false, leaving: false, seen: false, join: false, held: false, timer: 0 };
    var svg = p.svg = make("svg", { viewBox: v.join(" "), preserveAspectRatio: "none", fill: "#fff", "fill-rule": "evenodd", focusable: "false" });
    // decorative where the image was decorative, named where the image was named
    if (img && img.alt) { svg.setAttribute("role", "img"); svg.setAttribute("aria-label", img.alt); }
    else svg.setAttribute("aria-hidden", "true");
    function add(id, parent) { p.parts[id] = { el: make("path", { d: ART[id][2] }, parent), x: ART[id][0], y: ART[id][1], tf: "", op: "" }; }
    p.sliceEl = make("path", {}, make("clipPath", { id: p.id + "-sweep" }, svg));
    r = svg;
    if (kind.crop) {       // nothing is drawn below the still image's bottom edge
      make("rect", { x: v[0] - 2000, y: v[1] - 2000, width: v[2] + 4000, height: v[3] + 2000 }, make("clipPath", { id: p.id + "-crop" }, svg));
      r = make("g", { "clip-path": "url(#" + p.id + "-crop)" }, svg);
    }
    for (i = 0; i < MARK.length; i++) {
      if (MARK[i] === "G") p.sweepEl = make("g", {}, r);
      add(MARK[i], MARK[i] === "G" ? p.sweepEl : r);
    }
    if (kind.full) {
      for (i = 0; i < WORD.length; i++) add(WORD[i][0], svg);
      for (i = 0; i < TAG.length; i++) add(TAG[i], svg);
      for (i = 0; i < 2; i++) {
        r = RULES[i];
        p.parts["rule" + i] = { el: make("rect", { x: r[0], y: r[1], width: 92.25, height: 4.75, rx: 2.375 }, svg), x: r[2], y: r[1], tf: "", op: "" };
      }
    }
    // for tests: freeze this logo at time t (it stays frozen until play), or let it run again
    p.seek = function (t) { hold(p); p.held = true; paint(p, t); };
    p.pause = function () { hold(p); p.held = true; };
    p.play = function (t) { p.held = false; start(p, t || 0); };
    box.appendChild(svg);
    return p;
  }

  /* ------------------------------------------------------------------
     Playing. One requestAnimationFrame loop serves both logos and runs
     only while a piece is moving: the finished logo is still and a timer
     brings the exit. A logo that is off screen, or in a hidden tab, is
     stopped and emptied, so it plays from the start when it is seen again.
  ------------------------------------------------------------------ */
  var REST = (function (v) {
    if (typeof v === "string" && v.trim()) v = Number(v);
    return typeof v === "number" && isFinite(v) && v >= 0 ? Math.min(v, 86400) : REST_DEFAULT;
  })(CFG.LOGO_REST_SECONDS);
  var players = [], api = { players: players, rest: REST, active: false, frames: 0 };
  var raf = 0, io = null, motion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function frame(now) {
    raf = 0;
    api.frames++;
    var busy = false;
    try {
      players.forEach(function (p) {
        if (!p.on) return;
        if (p.t0 === null) p.t0 = now - p.from * 1000;
        var t = (now - p.t0) / 1000;
        if (p.leaving && t >= p.dur + p.kind.out) { p.leaving = false; p.t0 = now; t = 0; }   // gone: assemble again
        if (!p.leaving && t >= p.dur) { t = p.dur; p.on = false; rest(p); }                   // finished
        paint(p, t);
        busy = busy || p.on;
      });
    } catch (e) { fail(e); return; }
    if (busy) raf = requestAnimationFrame(frame);
  }
  function hold(p) { p.on = false; clearTimeout(p.timer); p.timer = 0; }
  function start(p, from) {
    hold(p);
    p.from = from; p.leaving = from >= p.dur; p.t0 = null; p.on = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  // The finished logo rests, then leaves and assembles again. REST 0 = it stays.
  function rest(p) {
    hold(p);
    if (REST > 0) p.timer = setTimeout(function () { p.timer = 0; start(p, p.dur); }, REST * 1000);
  }
  // A restart the visitor asked for (a tap on the logo): the finished logo leaves first, it is not cut away.
  function replay(p) {
    if (!api.active || !p.seen || p.held || (p.on && p.leaving)) return;
    start(p, !p.on && p.t === p.dur ? p.dur : 0);
  }
  // The tab is shown again, or the page came back from the back/forward cache: play from the start.
  function wake() {
    if (!api.active || document.hidden) return;
    players.forEach(function (p) { if (p.seen && !p.held) { paint(p, 0); start(p, 0); } });
  }
  function sleep() { players.forEach(hold); }
  function onSeen(entries) {
    try {
      entries.forEach(function (en) {
        var p = players.filter(function (o) { return o.box === en.target; })[0];
        if (!p || !api.active) return;
        var seen = en.isIntersecting && (en.intersectionRatio >= 0.45 || p.seen);    // in once half of it shows, out once none of it does
        if (seen === p.seen && !p.join) return;
        var join = p.join;
        p.seen = seen; p.join = false;
        if (p.held) return;
        if (!seen) { hold(p); paint(p, 0); }       // off screen: stopped and emptied, ready to play when it comes back
        else if (document.hidden) return;
        else if (join) rest(p);                    // it was already on screen as a still image: join the loop at its next round
        else start(p, 0);
      });
    } catch (e) { fail(e); }
  }

  // Switch the animation on. `late` = the still logos are already showing: do not take them away, start finished.
  function activate(late) {
    if (!players.length) {
      Array.prototype.forEach.call(document.querySelectorAll(".logo[data-logo]"), function (box, i) { players.push(build(box, i)); });
      var link = players[0] && players[0].box.closest ? players[0].box.closest("a") : null;
      if (link) link.addEventListener("click", function () { replay(players[0]); });
    }
    api.active = true;
    players.forEach(function (p) { hold(p); p.seen = p.held = false; p.join = late; paint(p, late ? p.dur : 0); });
    root.classList.add("js-logo");
    if (!io) io = new IntersectionObserver(onSeen, { threshold: [0, 0.5] });
    players.forEach(function (p) { io.unobserve(p.box); io.observe(p.box); });
  }
  // Switch it off: the still images come back.
  function deactivate() {
    api.active = false;
    players.forEach(hold);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (io) io.disconnect();
    root.classList.remove("js-logo");
  }
  function fail(e) {
    deactivate();
    players.forEach(function (p) { if (p.svg.parentNode) p.svg.parentNode.removeChild(p.svg); });
    players.length = 0;
    api.failed = true;
    if (window.console && console.warn) console.warn("[GooPub] The animated logo stopped; the still logo is shown instead.", e);
  }
  function still() { return !!(motion && motion.matches); }

  if (!("IntersectionObserver" in window) || !window.requestAnimationFrame || !document.createElementNS || !root.classList) return;
  window.__goopubLogo = api;
  try {
    // if the page already gave up waiting (the js-logo class is gone), the still logos are on screen
    if (!still()) activate(!root.classList.contains("js-logo"));
    else root.classList.remove("js-logo");
    document.addEventListener("visibilitychange", function () { if (document.hidden) sleep(); else wake(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) wake(); });
    // the visitor's motion setting can change while the page is open
    var onMotion = function () {
      if (api.failed) return;
      try { if (still()) deactivate(); else if (!api.active) activate(true); } catch (e) { fail(e); }
    };
    if (motion && motion.addEventListener) motion.addEventListener("change", onMotion);
    else if (motion && motion.addListener) motion.addListener(onMotion);
  } catch (e) { fail(e); }
})();
