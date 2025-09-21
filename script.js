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

  // Convert to Date objects
  const from = new Date(fromDate);
  const to = new Date(toDate);

// Check invalid range
  if (from > to) {
    alert("Invalid date range! 'From Date' cannot be later than 'To Date'.");
    $("#fromDate").val(""); // reset
    $("#toDate").val("");   // reset
    return;
  }

  const url = `https://api.upstox.com/v3/historical-candle/NSE_EQ|${instrumentKey}/days/1/${toDate}/${fromDate}`;

  $.ajax({
      url: url,
      type: 'GET',
      headers: {
          'Accept': 'application/json'
      },
      success: function (data) {
        // console.log(url)
          if (!data || !data.data || !data.data.candles || data.data.candles.length < 1) {
              alert("Not enough data to calculate.");
              return;
          }

          const candles = data.data.candles;

          let minValues = [];
          let maxValues = [];

          for (let i = 1; i < candles.length; i++) {
            const day = candles[i];
            const open = day[1];
            const high = day[2];
            const low = day[3];

              const highMinusOpen = high - open;
              // console.log("high - open")
              // console.log(highMinusOpen)
              const openMinusLow = open - low;
              // console.log("open - low")
              // console.log(openMinusLow)

              minValues.push(Math.min(highMinusOpen, openMinusLow));
              maxValues.push(Math.max(highMinusOpen, openMinusLow));
          };

          const minAvg = average(minValues);
          const maxAvg = average(maxValues);

          // console.log(minAvg)
          // console.log(maxAvg)
          

          const todayOpen = candles[0][1];
          // console.log(todayOpen)

          const upperBand = todayOpen + minAvg;
          const lowerBand = todayOpen - minAvg;

          // console.log(upperBand)
          // console.log(lowerBand)

          const upperTarget = todayOpen + maxAvg;
          const lowerTarget = todayOpen - maxAvg;

          const upperSL = upperBand - (maxAvg / 2);
          const lowerSL = lowerBand + (maxAvg / 2);

          $("#Bullish").html(`
              <h5 class="text-success mt-3">Bullish:</h5>
              <div class="row border">
              <div class="col-4 text-center border  border-bottom-0"><strong>Entry </strong></div>
              <div class="col-4 text-center border  border-bottom-0"><strong>Target</strong></div>
              <div class="col-4 text-center border  border-bottom-0"><strong>Stop Loss</strong></div>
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
              <div class="col-4 text-center border border-bottom-0"><strong>Entry </strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>Target</strong></div>
              <div class="col-4 text-center border border-bottom-0"><strong>Stop Loss</strong></div>
          </div>

              <div class="row border">
              <div class="col-4 text-center border border-top-0">${lowerBand.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${lowerTarget.toFixed(2)}</div>
              <div class="col-4 text-center border border-top-0">${lowerSL.toFixed(2)}</div>
              </div>
              `)
      },
      error: function (xhr) {
          console.error(xhr.responseText);
          alert("Error fetching data from Upstox API. Check instrument key, access token, and date range.");
      }
  });
});
