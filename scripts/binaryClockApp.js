angular.module('binaryClockApp', [])

// Pads a number to two digits ("7" -> "07"). Blank until the first tick sets
// the time fields.
.filter('twoDigits', function() {
  return function(n) {
    if (n === undefined) return '';
    return (n < 10 ? '0' : '') + n;
  };
})

.controller('ClockCtrl', function($scope, $interval) {
  $scope.showMenu = false;
  $scope.colorScheme = 'firenze';
  $scope.showDecimals = true;

  $scope.setColorScheme = function(scheme) {
    $scope.colorScheme = scheme;
  }

  // Bound with ng-keydown on <body>, so Escape closes the settings sheet.
  $scope.closeMenuOnEscape = function(event) {
    if (event.keyCode === 27) $scope.showMenu = false;
  };

  $interval(function(){
    var time = new Date();
    $scope.hours = new Date(time).getHours();
    $scope.minutes = new Date(time).getMinutes();
    $scope.seconds = new Date(time).getSeconds();
  }, 1000);
})