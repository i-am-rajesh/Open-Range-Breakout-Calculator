function average(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

$("#calculateBtn").click(function () {
  const instrumentKey = $("#instrumentKey").val().trim();
  const fromDate = $("#fromDate").val().trim();
  const toDate = $("#toDate").val().trim();

  if (!instrumentKey || !fromDate || !toDate) {
    alert("Please fill all fields!");
    return;
  }

  const from = new Date(fromDate);
  const to = new Date(toDate);

  if (from > to) {
    alert("Invalid date range! 'From Date' cannot be later than 'To Date'.");
    $("#fromDate").val("");
    $("#toDate").val("");
    return;
  }

  const url = `https://api.upstox.com/v3/historical-candle/NSE_EQ|${instrumentKey}/days/1/${toDate}/${fromDate}`;
  const currentDayURL = `https://api.upstox.com/v3/historical-candle/intraday/NSE_EQ|${instrumentKey}/days/1`;

  // Fetch current day open first
  $.ajax({
    url: currentDayURL,
    type: "GET",
    headers: { "Accept": "application/json" },
    success: function (currentDayData) {
      if (!currentDayData || !currentDayData.data || !currentDayData.data.candles) {
        alert("Not enough intraday data.");
        return;
      }

      const todayOpen = currentDayData.data.candles[0][1];
      console.log("Current day opening:", todayOpen);

      // Now fetch historical candles
      $.ajax({
        url: url,
        type: "GET",
        headers: { "Accept": "application/json" },
        success: function (data) {
          if (!data || !data.data || !data.data.candles || data.data.candles.length < 1) {
            alert("Not enough historical data.");
            return;
          }

          const candles = data.data.candles;
          let minValues = [];
          let maxValues = [];

          for (let i = 1; i < candles.length; i++) {
            const open = candles[i][1];
            const high = candles[i][2];
            const low = candles[i][3];

            const highMinusOpen = high - open;
            const openMinusLow = open - low;

            minValues.push(Math.min(highMinusOpen, openMinusLow));
            maxValues.push(Math.max(highMinusOpen, openMinusLow));
          }

          const minAvg = average(minValues);
          const maxAvg = average(maxValues);
          console.log("historical day minAvg:", minAvg);
          console.log("historical day maxAvg:", maxAvg);

          const upperBand = todayOpen + minAvg;
          const lowerBand = todayOpen - minAvg;

          const upperTarget = todayOpen + maxAvg;
          const lowerTarget = todayOpen - maxAvg;

          const upperSL = upperBand - (maxAvg / 2);
          const lowerSL = lowerBand + (maxAvg / 2);

          $("#Open").html(`
          <h5 class="text-info mt-3">Open:</h5>
            <div class="row border">
              <div class="col-4 text-center border border-bottom-0"><strong>Open</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>MinAvg</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>MaxAvg</strong></div>
            </div>

            <div class="row border">
              <div class="col-4 text-center border border-top-0">${todayOpen.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${minAvg.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${maxAvg.toFixed(2)}</div>
            </div>

          `)

          $("#Bullish").html(`
            <h5 class="text-success mt-3">Bullish:</h5>
            <div class="row border">
              <div class="col-4 text-center border border-bottom-0"><strong>Entry</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>Target</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>Stop Loss</strong></div>
            </div>
            <div class="row border">
              <div class="col-4 text-center border border-top-0">${upperBand.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${upperTarget.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${upperSL.toFixed(2)}</div>
            </div>
          `);

          $("#Bearish").html(`
            <h5 class="text-danger mt-3">Bearish:</h5>
            <div class="row border">
              <div class="col-4 text-center border border-bottom-0"><strong>Entry</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>Target</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>Stop Loss</strong></div>
            </div>
            <div class="row border">
              <div class="col-4 text-center border border-top-0">${lowerBand.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${lowerTarget.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${lowerSL.toFixed(2)}</div>
            </div>
          `);
        },
        error: function (xhr) {
          console.error(xhr.responseText);
          alert("Error fetching historical data.");
        }
      });
    },
    error: function (xhr) {
      console.error(xhr.responseText);
      alert("Error fetching intraday data.");
    }
  });
});
