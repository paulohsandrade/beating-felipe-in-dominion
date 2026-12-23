'use strict';
// Fixed benchmark kingdoms (v2.0 S0). Do NOT edit them: results are only comparable on the same list.
// HIDDEN is for final checks only; never tune rules against it.
const K = s => s.split(',');

const SUITE = {
  // 10 engine-friendly
  E1: K('Chapel,Village,Smithy,Laboratory,Market,Festival,Cellar,Moat,Merchant,Workshop'),
  E2: K('Chapel,Laboratory,Market,Festival,Throne Room,Village,Remodel,Harbinger,Gardens,Militia'),
  E3: K('Chapel,Village,Smithy,Festival,Library,Market,Moneylender,Vassal,Poacher,Bureaucrat'),
  E4: K('Sentry,Village,Smithy,Laboratory,Market,Council Room,Cellar,Militia,Mine,Artisan'),
  E5: K('Chapel,Village,Council Room,Festival,Laboratory,Militia,Merchant,Harbinger,Moat,Remodel'),
  E6: K('Sentry,Laboratory,Festival,Library,Village,Throne Room,Poacher,Workshop,Moneylender,Gardens'),
  E7: K('Chapel,Market,Laboratory,Smithy,Village,Bandit,Sentry,Cellar,Mine,Moat'),
  E8: K('Moneylender,Village,Smithy,Laboratory,Market,Throne Room,Harbinger,Vassal,Bureaucrat,Artisan'),
  E9: K('Cellar,Village,Festival,Smithy,Council Room,Library,Chapel,Poacher,Merchant,Gardens'),
  E10: K('Chapel,Sentry,Laboratory,Market,Council Room,Village,Throne Room,Artisan,Militia,Bandit'),
  // 5 with Witch
  W1: K('Witch,Chapel,Laboratory,Village,Market,Moat,Smithy,Festival,Cellar,Merchant'),
  W2: K('Witch,Village,Smithy,Moat,Merchant,Vassal,Workshop,Bureaucrat,Gardens,Militia'),
  W3: K('Witch,Laboratory,Festival,Library,Moneylender,Poacher,Remodel,Harbinger,Throne Room,Mine'),
  W4: K('Witch,Sentry,Market,Village,Council Room,Moat,Artisan,Bandit,Cellar,Workshop'),
  W5: K('Witch,Chapel,Throne Room,Smithy,Village,Poacher,Gardens,Harbinger,Remodel,Mine'),
  // 5 random (drawn once, seed 20261223)
  R1: K('Library,Vassal,Moneylender,Smithy,Laboratory,Gardens,Poacher,Merchant,Harbinger,Market'),
  R2: K('Gardens,Remodel,Bandit,Moneylender,Militia,Harbinger,Workshop,Council Room,Village,Moat'),
  R3: K('Harbinger,Bandit,Festival,Smithy,Library,Laboratory,Artisan,Chapel,Moat,Council Room'),
  R4: K('Remodel,Throne Room,Mine,Market,Workshop,Bureaucrat,Council Room,Moneylender,Sentry,Laboratory'),
  R5: K('Sentry,Artisan,Cellar,Bandit,Throne Room,Poacher,Laboratory,Witch,Library,Market'),
};

const HIDDEN = {
  H1: K('Chapel,Village,Smithy,Market,Council Room,Harbinger,Moat,Vassal,Artisan,Mine'),
  H2: K('Chapel,Laboratory,Village,Library,Festival,Bandit,Workshop,Merchant,Bureaucrat,Remodel'),
  H3: K('Sentry,Laboratory,Smithy,Village,Festival,Throne Room,Militia,Harbinger,Gardens,Moneylender'),
  H4: K('Cellar,Laboratory,Market,Village,Council Room,Poacher,Chapel,Throne Room,Bandit,Moat'),
  H5: K('Sentry,Village,Council Room,Market,Library,Merchant,Vassal,Remodel,Workshop,Smithy'),
  H6: K('Witch,Chapel,Village,Council Room,Laboratory,Library,Bandit,Vassal,Workshop,Artisan'),
  H7: K('Witch,Smithy,Market,Cellar,Harbinger,Mine,Moneylender,Militia,Village,Moat'),
  H8: K('Witch,Sentry,Festival,Laboratory,Poacher,Merchant,Bureaucrat,Throne Room,Gardens,Moat'),
  H9: K('Poacher,Remodel,Festival,Market,Gardens,Merchant,Witch,Council Room,Village,Militia'),
  H10: K('Militia,Laboratory,Sentry,Cellar,Merchant,Chapel,Remodel,Library,Smithy,Moat'),
};

module.exports = { SUITE, HIDDEN };
